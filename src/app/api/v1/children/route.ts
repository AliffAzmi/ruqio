import { parentEndpoint, readJson } from '@/server/http';
import { createChild, readChildren } from '@/server/workflows/foundation';
export const GET = parentEndpoint(async (runtime, actor) => readChildren(runtime.app, actor));
export const POST = parentEndpoint(
  async (runtime, actor, request) =>
    createChild(
      runtime.app,
      actor,
      await readJson(request),
      request.headers.get('idempotency-key') ?? '',
    ),
  201,
);
