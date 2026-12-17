export function GET() { return Response.json({ status: 'alive', mode: 'scaffold' }, { headers: { 'Cache-Control': 'no-store' } }); }
