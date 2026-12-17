import { randomUUID } from 'node:crypto';
import { getRuntime } from '@/server/runtime';
import { AccessDenied, resolveParent } from '@/modules/identity/server';
import { readInvalidations } from '@/server/workflows/realtime';
import { apiError } from '@/contracts/api';
const streams = new Map<string, number>();
export async function GET(request: Request) {
  const runtime = getRuntime();
  if (!runtime)
    return Response.json(
      apiError('PLATFORM_UNAVAILABLE', 'errors.PLATFORM_UNAVAILABLE', randomUUID()),
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  let actor;
  try {
    actor = await resolveParent(runtime.identity, request.headers);
  } catch {
    return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  let cursor = request.headers.get('last-event-id') ?? '0';
  if (!/^\d{1,18}$/.test(cursor)) return new Response(null, { status: 400 });
  if ((streams.get(actor.sessionId) ?? 0) >= 3) return new Response(null, { status: 429 });
  const sessionId = actor.sessionId;
  streams.set(sessionId, (streams.get(sessionId) ?? 0) + 1);
  let timer: ReturnType<typeof setTimeout> | undefined,
    closed = false;
  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (timer) clearTimeout(timer);
    const count = (streams.get(sessionId) ?? 1) - 1;
    if (count > 0) streams.set(sessionId, count);
    else streams.delete(sessionId);
    request.signal.removeEventListener('abort', cleanup);
  };
  const encoder = new TextEncoder();
  let lastAuth = Date.now(),
    lastHeartbeat = 0;
  const stream = new ReadableStream({
    start(controller) {
      request.signal.addEventListener('abort', cleanup, { once: true });
      async function poll() {
        if (closed) return;
        try {
          if (Date.now() - lastAuth >= 60000) {
            actor = await resolveParent(runtime!.identity, request.headers);
            lastAuth = Date.now();
          }
          const result = await readInvalidations(runtime!.app, actor!, cursor);
          if (closed) return;
          cursor = result.cursor;
          if (result.syncRequired)
            controller.enqueue(encoder.encode(`id: ${cursor}\nevent: sync.required\ndata: {}\n\n`));
          for (const event of result.events)
            controller.enqueue(
              encoder.encode(
                `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify(event.payload)}\n\n`,
              ),
            );
          if (Date.now() - lastHeartbeat >= 25000) {
            controller.enqueue(encoder.encode(': heartbeat\n\n'));
            lastHeartbeat = Date.now();
          }
          timer = setTimeout(poll, 1000);
        } catch (error) {
          if (!closed) {
            controller.enqueue(
              encoder.encode(
                error instanceof AccessDenied
                  ? 'event: session.revoked\ndata: {}\n\n'
                  : 'event: sync.required\ndata: {}\n\n',
              ),
            );
            controller.close();
          }
          cleanup();
        }
      }
      void poll();
    },
    cancel: cleanup,
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
