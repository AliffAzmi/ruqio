import { getRuntime } from '@/server/runtime';
import { randomUUID } from 'node:crypto';
import { apiError } from '@/contracts/api';
import { readJson, HttpError } from '@/server/http';
async function handler(request: Request) {
  const id = randomUUID(),
    headers = { 'Cache-Control': 'no-store', 'X-Request-Id': id };
  const runtime = getRuntime();
  if (!runtime)
    return Response.json(apiError('PLATFORM_UNAVAILABLE', 'errors.PLATFORM_UNAVAILABLE', id), {
      status: 503,
      headers,
    });
  try {
    if (request.method === 'POST') {
      if (request.headers.get('origin') !== runtime.origin)
        throw new HttpError(403, 'ORIGIN_DENIED');
      const body = await readJson(request);
      const incoming = new Headers(request.headers);
      incoming.delete('content-length');
      request = new Request(request.url, {
        method: 'POST',
        headers: incoming,
        body: JSON.stringify(body),
      });
    }
    const response = await runtime.identity.handler(request);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500,
      code = error instanceof HttpError ? error.code : 'INTERNAL_ERROR';
    return Response.json(apiError(code, `errors.${code}`, id), { status, headers });
  }
}
export { handler as GET, handler as POST };
