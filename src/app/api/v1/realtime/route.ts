import { parentEndpoint } from '@/server/http';
import { readInvalidations } from '@/server/workflows/realtime';
import { z } from 'zod';
export const GET = parentEndpoint(async (runtime, actor, request) => {
  const cursor = z
    .string()
    .regex(/^\d{1,18}$/)
    .parse(new URL(request.url).searchParams.get('cursor') ?? '0');
  return readInvalidations(runtime.app, actor, cursor);
});
