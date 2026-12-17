import { parentEndpoint, HttpError } from '@/server/http';
import { readChild } from '@/server/workflows/foundation';
export const GET = parentEndpoint(async (runtime, actor, request) => {
  const id = new URL(request.url).pathname.split('/').at(-1)!;
  const child = await readChild(runtime.app, actor, id);
  if (!child) throw new HttpError(404, 'NOT_FOUND');
  return child;
});
