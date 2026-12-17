import { randomUUID } from 'node:crypto';
import { apiSuccess } from '@/contracts/api';

export function GET() {
  const requestId = randomUUID();
  return Response.json(apiSuccess({ status: 'alive', mode: 'scaffold' }, requestId), {
    status: 200,
    headers: { 'Cache-Control': 'no-store', 'X-Request-Id': requestId },
  });
}
