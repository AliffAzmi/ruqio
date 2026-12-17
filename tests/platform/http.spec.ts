import { test, expect } from '@playwright/test';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
const origin = 'http://127.0.0.1:3109';
const family = { name: 'HTTP synthetic family', timezone: 'Asia/Kuala_Lumpur', locale: 'en-MY' };
const child = {
  nickname: 'HTTP fixture',
  ageBand: '6-9',
  avatarId: 'starter-sprout',
  locale: 'en-MY',
  readingMode: 'simple',
};
test('live auth and family API: verify, initialize, replay, protect and revoke', async ({
  request,
  playwright,
}) => {
  const authHeaders = { origin };
  const email = 'http-parent@example.test',
    password = 'Synthetic-test-password-904';
  expect(
    (
      await request.post('/api/auth/sign-up/email', {
        headers: authHeaders,
        data: { email, password, name: 'Synthetic parent' },
      })
    ).ok(),
  ).toBe(true);
  expect(
    (
      await request.post('/api/auth/sign-in/email', {
        headers: authHeaders,
        data: { email, password },
      })
    ).status(),
  ).toBe(403);
  const directory = process.env.RUQIO_LOCAL_MAIL_DIRECTORY!;
  const mail = await Promise.all(
    (await readdir(directory)).map(async (file) =>
      JSON.parse(await readFile(path.join(directory, file), 'utf8')),
    ),
  );
  const url = new URL(mail.find((item) => item.to === email).url);
  expect((await request.get(url.pathname + url.search, { maxRedirects: 0 })).status()).toBeLessThan(
    400,
  );
  expect(
    (
      await request.post('/api/auth/sign-in/email', {
        headers: authHeaders,
        data: { email, password },
      })
    ).ok(),
  ).toBe(true);
  const create = await request.post('/api/v1/families', {
    headers: { origin, 'idempotency-key': 'http-family-key' },
    data: family,
  });
  expect(create.status()).toBe(201);
  const id = (await create.json()).data.id;
  expect(
    (
      await (
        await request.post('/api/v1/families', {
          headers: { origin, 'idempotency-key': 'http-family-key' },
          data: family,
        })
      ).json()
    ).data.id,
  ).toBe(id);
  expect(
    (
      await request.post('/api/v1/families', {
        headers: { origin, 'idempotency-key': 'http-family-key' },
        data: { ...family, name: 'changed' },
      })
    ).status(),
  ).toBe(409);
  expect(
    (
      await request.post('/api/v1/children', {
        headers: { origin: 'https://untrusted.example', 'idempotency-key': 'bad-origin-key' },
        data: child,
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post('/api/v1/children', {
        headers: { origin, 'idempotency-key': 'tenant-inject-key' },
        data: { ...child, familyId: id },
      })
    ).status(),
  ).toBe(422);
  expect(
    (
      await request.post('/api/v1/children', {
        headers: { origin, 'idempotency-key': 'oversize-key' },
        data: { nickname: 'x'.repeat(70000) },
      })
    ).status(),
  ).toBe(413);
  const profile = await request.post('/api/v1/children', {
    headers: { origin, 'idempotency-key': 'http-child-key' },
    data: child,
  });
  expect(profile.status()).toBe(201);
  const childId = (await profile.json()).data.id;
  expect((await (await request.get(`/api/v1/children/${childId}`)).json()).data.nickname).toBe(
    child.nickname,
  );
  expect(
    (await request.get('/api/v1/children/00000000-0000-4000-8000-000000000099')).status(),
  ).toBe(404);
  const list = await request.get('/api/v1/children');
  expect((await list.json()).data).toHaveLength(1);
  expect(list.headers()['cache-control']).toBe('no-store');
  const limits = await (await request.get('/api/v1/entitlements')).json();
  expect(limits.data.limits.activeChildren).toBe(3);
  const anonymous = await playwright.request.newContext({ baseURL: origin });
  try {
    expect(
      (
        await anonymous.get('/api/v1/children', {
          headers: { 'x-family-id': id, 'x-actor-kind': 'parent' },
        })
      ).status(),
    ).toBe(401);
  } finally {
    await anonymous.dispose();
  }
  expect((await request.get('/api/v1/admin/status')).status()).toBe(401);
  expect(
    (
      await request.post('/api/v1/admin/sessions', {
        headers: { origin },
        data: { code: '000000' },
      })
    ).status(),
  ).toBe(403);
  const controller = new AbortController();
  const cookies = (await request.storageState()).cookies
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
  const stream = await fetch(origin + '/api/v1/realtime/stream', {
    headers: { cookie: cookies },
    signal: controller.signal,
  });
  expect(stream.status).toBe(200);
  expect(stream.headers.get('content-type')).toBe('text/event-stream');
  const reader = stream.body!.getReader();
  expect(new TextDecoder().decode((await reader.read()).value)).toContain('heartbeat');
  controller.abort();
  await reader.cancel().catch(() => {});
  expect((await request.post('/api/auth/sign-out', { headers: authHeaders, data: {} })).ok()).toBe(
    true,
  );
  expect((await request.get('/api/v1/children')).status()).toBe(401);
});
