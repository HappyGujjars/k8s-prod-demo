import type { TPaginationMeta } from './user.schema';

export interface IFieldError {
  field: string;
  message: string;
}

export interface IApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: IFieldError[];
  timestamp?: string;
  path?: string;
}

export interface IApiError {
  status: number;
  message: string;
  fieldErrors?: IFieldError[];
}

export interface IApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
  meta?: TPaginationMeta;
  timestamp: string;
}
