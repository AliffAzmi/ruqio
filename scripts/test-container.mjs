import assert from 'node:assert/strict';

// Fixed CI loopback target; never accept a production URL or external credentials.
const origin = 'http://127.0.0.1:3110';
let live;
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    live = await fetch(`${origin}/api/health/live`, { signal: AbortSignal.timeout(2000) });
    if (live.status === 200) break;
  } catch {
    // Container startup can precede the listening socket.
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
assert.equal(live?.status, 200, 'Preview container did not become live');
assert.equal(live.headers.get('cache-control'), 'no-store');
assert.equal((await live.json()).data.status, 'alive');

for (const route of ['/api/health/ready', '/api/v1/families/current', '/api/auth/get-session']) {
  const response = await fetch(`${origin}${route}`);
  assert.equal(response.status, 503, `${route} must fail closed in preview`);
  assert.equal(response.headers.get('cache-control'), 'no-store');
}
for (const route of ['/', '/parent', '/kid', '/tv', '/admin']) {
  const response = await fetch(`${origin}${route}`);
  assert.equal(response.status, 200, `${route} synthetic shell unavailable`);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.match(await response.text(), /Engineering preview/);
}
assert.equal((await fetch(`${origin}/preview/components`)).status, 404);
for (const family of ['baloo-2', 'nunito']) {
  const response = await fetch(`${origin}/fonts/${family}-latin.woff2`);
  assert.equal(response.status, 200);
  assert.equal(
    Buffer.from(await response.arrayBuffer())
      .subarray(0, 4)
      .toString(),
    'wOF2',
  );
}
console.log(
  'Container smoke passed: live, gated readiness/auth/data/gallery, synthetic shells and local fonts.',
);
