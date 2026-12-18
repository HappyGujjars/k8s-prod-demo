import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import { AxiosError, type AxiosRequestConfig } from 'axios';
import type { IApiError, IApiErrorResponse } from '../types/api.types';
import type { IApiTraceEntry } from '../types/user.schema';
import { formatTraceTimestamp } from '../utils/date.utils';
import { axiosClient } from './axiosClient';

export interface IAxiosQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
}

interface IStoreStateSnapshot {
  auth: {
    apiBaseUrl: string;
    bearerToken: string;
  };
}

function buildRequestUrl(baseUrl: string, path: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

function buildTraceNote(status: number): string | undefined {
  if (status === 401) {
    return 'Istio RequestAuthentication rejected token';
  }
  if (status === 403) {
    return 'Istio AuthorizationPolicy blocked request';
  }
  if (status === 0) {
    return 'Network error / unreachable';
  }
  return undefined;
}

function buildTraceEntry(
  method: string,
  url: string,
  status: number,
  durationMs: number,
  ok: boolean,
): IApiTraceEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    method,
    url,
    status,
    durationMs,
    timestamp: formatTraceTimestamp(),
    ok,
    note: buildTraceNote(status),
  };
}

function toApiError(error: AxiosError<IApiErrorResponse>): IApiError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;
  const message =
    payload?.message ??
    (status > 0
      ? `Request failed with status ${status}`
      : error.message || 'Unable to reach backend API');

  return {
    status,
    message,
    fieldErrors: payload?.errors,
  };
}

export const axiosBaseQuery: BaseQueryFn<
  IAxiosQueryArgs,
  unknown,
  IApiError
> = async ({ url, method = 'GET', data, params }, api) => {
  const state = api.getState() as IStoreStateSnapshot;
  const fullUrl = buildRequestUrl(state.auth.apiBaseUrl, url);
  const normalizedMethod = method.toUpperCase();
  const startedAt = performance.now();
  const rawToken = state.auth.bearerToken.trim();
  const authHeader = rawToken
    ? rawToken.toLowerCase().startsWith('bearer ')
      ? rawToken
      : `Bearer ${rawToken}`
    : undefined;

  try {
    const result = await axiosClient.request<unknown>({
      url: fullUrl,
      method: normalizedMethod,
      data,
      params,
      headers: authHeader ? { Authorization: authHeader } : undefined,
    });

    const durationMs = Math.round(performance.now() - startedAt);
    api.dispatch({
      type: 'inspector/recordTrace',
      payload: buildTraceEntry(
        normalizedMethod,
        fullUrl,
        result.status,
        durationMs,
        true,
      ),
    });

    return { data: result.data };
  } catch (err) {
    const axiosErr = err as AxiosError<IApiErrorResponse>;
    const status = axiosErr.response?.status ?? 0;
    const durationMs = Math.round(performance.now() - startedAt);

    api.dispatch({
      type: 'inspector/recordTrace',
      payload: buildTraceEntry(
        normalizedMethod,
        fullUrl,
        status,
        durationMs,
        false,
      ),
    });

    return { error: toApiError(axiosErr) };
  }
};
