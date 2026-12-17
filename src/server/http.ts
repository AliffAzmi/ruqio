import 'server-only';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';
import { apiError, apiSuccess } from '@/contracts/api';
import { AccessDenied, resolveParent, type ParentActor } from '@/modules/identity/server';
import { Conflict } from '@/server/workflows/foundation';
import { getRuntime } from './runtime';

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
  }
}
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new HttpError(415, 'JSON_REQUIRED');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'INVALID_JSON');
  let total = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > 65536) {
      await reader.cancel();
      throw new HttpError(413, 'BODY_TOO_LARGE');
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'INVALID_JSON');
  }
}
export function parentEndpoint(
  operation: (
    runtime: NonNullable<ReturnType<typeof getRuntime>>,
    actor: ParentActor,
    request: Request,
  ) => Promise<unknown>,
  status = 200,
) {
  return async (request: Request) => {
    const requestId = randomUUID(),
      headers = { 'Cache-Control': 'no-store', 'X-Request-Id': requestId };
    try {
      const runtime = getRuntime();
      if (!runtime) throw new HttpError(503, 'PLATFORM_UNAVAILABLE');
      if (
        !['GET', 'HEAD'].includes(request.method) &&
        request.headers.get('origin') !== runtime.origin
      )
        throw new HttpError(403, 'ORIGIN_DENIED');
      const actor = await resolveParent(runtime.identity, request.headers);
      return Response.json(apiSuccess(await operation(runtime, actor, request), requestId), {
        status,
        headers,
      });
    } catch (error) {
      const code =
        error instanceof HttpError
          ? error.code
          : error instanceof AccessDenied
            ? 'ACCESS_DENIED'
            : error instanceof Conflict
              ? error.code
              : error instanceof ZodError
                ? 'INVALID_INPUT'
                : 'INTERNAL_ERROR';
      const status =
        error instanceof HttpError
          ? error.status
          : error instanceof AccessDenied
            ? error.status
            : error instanceof Conflict
              ? 409
              : error instanceof ZodError
                ? 422
                : 500;
      return Response.json(apiError(code, `errors.${code}`, requestId), { status, headers });
    }
  };
}
