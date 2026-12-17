import { parentEndpoint, HttpError } from '@/server/http';
import { readFamily } from '@/server/workflows/foundation';
import { FREE_LIMITS } from '@/modules/entitlements';
export const GET = parentEndpoint(async (runtime, actor) => {
  if (!(await readFamily(runtime.app, actor))) throw new HttpError(404, 'NOT_FOUND');
  return { plan: 'free', policyVersion: 1, limits: FREE_LIMITS };
});
