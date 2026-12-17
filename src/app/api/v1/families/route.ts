import { parentEndpoint, readJson } from '@/server/http';
import { createFamily } from '@/server/workflows/foundation';
export const POST = parentEndpoint(
  async (runtime, actor, request) =>
    createFamily(
      runtime.app,
      actor,
      await readJson(request),
      request.headers.get('idempotency-key') ?? '',
    ),
  201,
);
