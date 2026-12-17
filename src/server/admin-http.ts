import 'server-only';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';
import { apiError } from '@/contracts/api';
import { getRuntime } from './runtime';
import { HttpError } from './http';
import { AccessDenied } from '@/modules/identity/server';
export function adminEndpoint(
  action: (
    runtime: NonNullable<ReturnType<typeof getRuntime>>,
    request: Request,
    requestId: string,
  ) => Promise<Response>,
) {
  return async (request: Request) => {
    const id = randomUUID();
    try {
      const runtime = getRuntime();
      if (!runtime) throw new HttpError(503, 'PLATFORM_UNAVAILABLE');
      if (request.method !== 'GET' && request.headers.get('origin') !== runtime.origin)
        throw new HttpError(403, 'ORIGIN_DENIED');
      const response = await action(runtime, request, id);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Request-Id', id);
      return response;
    } catch (error) {
      const status =
        error instanceof AccessDenied
          ? error.status
          : error instanceof HttpError
            ? error.status
            : error instanceof ZodError
              ? 422
              : 500;
      return Response.json(
        apiError(status === 500 ? 'INTERNAL_ERROR' : 'ACCESS_DENIED', `errors.ACCESS_DENIED`, id),
        { status, headers: { 'Cache-Control': 'no-store', 'X-Request-Id': id } },
      );
    }
  };
}
