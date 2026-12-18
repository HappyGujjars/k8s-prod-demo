import type { IApiError } from '../types/api.types';

export function extractApiErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (typeof error === 'object' && error !== null) {
    if ('data' in error) {
      const data = (error as { data?: unknown }).data;
      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof (data as IApiError).message === 'string'
      ) {
        return (data as IApiError).message;
      }
    }
    if ('message' in error && typeof (error as { message: unknown }).message === 'string') {
      return (error as { message: string }).message;
    }
  }
  return fallbackMessage;
}
