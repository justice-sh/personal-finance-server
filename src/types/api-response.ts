import { HttpStatus } from '@nestjs/common';

interface Response {
  title?: string; // TODO: make this mandatory
  message: string;
}

export type ListMeta = {
  total: number;
  limit: number;
  page: number;
};

export interface DataResponse<T = null> extends Response {
  data: T;
}

export interface ErrorResponse {
  title?: string;
  message: string;
  status: HttpStatus;
  timestamp?: string;
  path?: string;
  method?: string;
  stack?: string;
  metadata?: ErrorMeta;
}

export type ErrorMeta = Record<string, string | number | boolean>;

export interface PaginatedResponse<T> extends Response {
  list: T[];
  meta: ListMeta;
}

export interface PaginatedResult<T> {
  list: T[];
  meta: ListMeta;
}
