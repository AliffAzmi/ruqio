import { getIdentityRuntime } from '@/server/identity-runtime';
import { randomUUID } from 'node:crypto';
import { apiError } from '@/contracts/api';
import { readJson, HttpError } from '@/server/http';
import { googleSignInBody } from '@/modules/identity';
async function handler(request: Request) {
  const id = randomUUID(),
    headers = { 'Cache-Control': 'no-store', 'X-Request-Id': id };
  const runtime = getIdentityRuntime();
  if (!runtime)
    return Response.json(apiError('PLATFORM_UNAVAILABLE', 'errors.PLATFORM_UNAVAILABLE', id), {
      status: 503,
      headers,
    });
  try {
    if (runtime.mode === 'google') {
      const path = new URL(request.url).pathname;
      const allowed =
        request.method === 'GET'
          ? ['/api/auth/callback/google', '/api/auth/get-session']
          : ['/api/auth/sign-in/social', '/api/auth/sign-out'];
      if (!allowed.includes(path)) throw new HttpError(404, 'NOT_FOUND');
    }
    if (request.method === 'POST') {
      if (request.headers.get('origin') !== runtime.origin)
        throw new HttpError(403, 'ORIGIN_DENIED');
      const body = await readJson(request);
      if (
        runtime.mode === 'google' &&
        new URL(request.url).pathname === '/api/auth/sign-in/social' &&
        !googleSignInBody.safeParse(body).success
      )
        throw new HttpError(422, 'INVALID_INPUT');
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
