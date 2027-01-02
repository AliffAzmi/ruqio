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
  const html = await response.text();
  if (route === '/') {
    assert.match(html, /Little deeds/);
    assert.match(html, /Family setup and child gameplay are still in development/);
    assert.match(html, /blooming-seed\.svg/);
    assert.match(html, /family-hero-v1\.webp/);
  } else assert.match(html, /Engineering preview/);
}
assert.equal((await fetch(`${origin}/preview/components`)).status, 404);
for (const name of ['family-hero', 'reading-card', 'helping-card', 'growing-card']) {
  const response = await fetch(`${origin}/illustrations/landing-v2/${name}-v1.webp`);
  assert.equal(response.status, 200, 'Landing illustration unavailable');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
}
const logo = await fetch(`${origin}/brand/blooming-seed.svg`);
assert.equal(logo.status, 200);
assert.match(await logo.text(), /<svg/);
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
