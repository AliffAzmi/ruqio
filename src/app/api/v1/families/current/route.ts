import { parentEndpoint } from '@/server/http';
import { readFamily } from '@/server/workflows/foundation';
export const GET = parentEndpoint(async (runtime, actor) => readFamily(runtime.app, actor));
