import { z } from 'zod';

// Server-generated correlation IDs only. Client headers must not be trusted here.
export const requestIdSchema = z.uuid();
export type ApiMeta = { requestId: string };
export type ApiSuccess<T> = { data: T; meta: ApiMeta };
export type ApiError = {
  error: { code: string; messageKey: string; details?: Record<string, string> };
  meta: ApiMeta;
};

export function apiSuccess<T>(data: T, requestId: string): ApiSuccess<T> {
  return { data, meta: { requestId: requestIdSchema.parse(requestId) } };
}

// No raw exceptions, SQL errors, request bodies or arbitrary validation payloads.
export function apiError(code: string, messageKey: string, requestId: string): ApiError {
  return { error: { code, messageKey }, meta: { requestId: requestIdSchema.parse(requestId) } };
}
