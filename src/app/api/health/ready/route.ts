export function GET() { return Response.json({ status: 'not_ready', reason: 'foundation_not_implemented' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
