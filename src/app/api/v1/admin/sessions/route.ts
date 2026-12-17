import { z } from 'zod';
import { adminEndpoint } from '@/server/admin-http';
import { readJson, HttpError } from '@/server/http';
import { issueAdminSession, revokeAdmin } from '@/modules/admin/server';
import { apiSuccess } from '@/contracts/api';
export const POST = adminEndpoint(async (runtime, request, id) => {
  if (request.headers.has('idempotency-key'))
    throw new HttpError(400, 'CREDENTIAL_REPLAY_FORBIDDEN');
  const body = z
    .object({ code: z.string().regex(/^\d{6}$/) })
    .strict()
    .parse(await readJson(request));
  const token = await issueAdminSession(runtime.identity, runtime.auth, request.headers, body.code);
  return Response.json(apiSuccess({ authenticated: true }, id), {
    status: 201,
    headers: {
      'Set-Cookie': `ruqio_admin=${token}; HttpOnly; SameSite=Strict; Path=/api/v1/admin; Max-Age=28800${runtime.origin.startsWith('https:') ? '; Secure' : ''}`,
    },
  });
});
export const DELETE = adminEndpoint(async (runtime, request, id) => {
  await revokeAdmin(runtime.auth, request.headers);
  return Response.json(apiSuccess({ revoked: true }, id), {
    headers: {
      'Set-Cookie': 'ruqio_admin=; HttpOnly; SameSite=Strict; Path=/api/v1/admin; Max-Age=0',
    },
  });
});
