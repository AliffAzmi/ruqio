import { randomUUID } from 'node:crypto';
import { apiSuccess } from '@/contracts/api';

export function GET() {
  const requestId = randomUUID();
  return Response.json(
    apiSuccess({ status: 'not_ready', reason: 'foundation_not_implemented' }, requestId),
    {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'X-Request-Id': requestId },
    },
  );
}
