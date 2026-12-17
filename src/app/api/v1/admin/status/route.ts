import { adminEndpoint } from '@/server/admin-http';
import { resolveAdmin } from '@/modules/admin/server';
import { apiSuccess } from '@/contracts/api';
export const GET = adminEndpoint(async (runtime, request, id) => {
  const actor = await resolveAdmin(runtime.auth, request.headers, 'operations');
  return Response.json(apiSuccess({ role: actor.role }, id));
});
