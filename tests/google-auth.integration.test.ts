import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import {
  createIdentity,
  type Identity,
  type Mail,
} from '../src/modules/identity/infrastructure/create-auth';
import { resolveParent } from '../src/modules/identity/infrastructure/actors';
import { startTestDatabase } from './helpers/database';
import { GET, POST } from '../src/app/api/auth/[...all]/route';
import { GET as readCurrentFamily } from '../src/app/api/v1/families/current/route';

// Synthetic provider HTTP responses exercise the real library, callback and PG
// adapter. They are not evidence of live Google credentials or user consent.
const origin = 'https://ruqio.aliffazmi.com';
const clientId = 'synthetic-client.apps.googleusercontent.com';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = {
  ...publicKey.export({ format: 'jwk' }),
  kid: 'synthetic-key',
  alg: 'RS256',
  use: 'sig',
};
let db: Awaited<ReturnType<typeof startTestDatabase>>;
let identity: Identity;
let localIdentity: Identity;
const mail: Mail[] = [];
const claims = new Map<string, { email: string; verified: boolean; sub: string }>();
const providerCalls: string[] = [];
let httpRuntime: { identity: Identity; origin: string; mode: 'google' } | null = null;
vi.mock('../src/server/identity-runtime', () => ({ getIdentityRuntime: () => httpRuntime }));

function cookies(response: Response) {
  return response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');
}
async function start(extra: Record<string, unknown> = {}) {
  return identity.handler(
    new Request(`${origin}/api/auth/sign-in/social`, {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ provider: 'google', callbackURL: `${origin}/parent`, ...extra }),
    }),
  );
}
async function callback(email: string, verified = true, sub = email) {
  const initial = await start();
  expect(initial.status).toBe(200);
  const authorization = new URL((await initial.json()).url);
  const code = randomBytes(16).toString('hex');
  claims.set(code, { email, verified, sub });
  const url = `${origin}/api/auth/callback/google?state=${encodeURIComponent(authorization.searchParams.get('state')!)}&code=${code}`;
  const headers = { cookie: cookies(initial) };
  const response = await identity.handler(new Request(url, { headers }));
  return { response, url, headers };
}

beforeAll(async () => {
  db = await startTestDatabase();
  const shared = { pool: db.auth, baseURL: origin, secret: randomBytes(32).toString('hex') };
  identity = createIdentity({
    ...shared,
    mode: 'google',
    google: { clientId, clientSecret: 'synthetic-provider-secret' },
  });
  localIdentity = createIdentity({
    ...shared,
    sendMail: async (value) => {
      mail.push(value);
    },
  });
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    providerCalls.push(url);
    if (url === 'https://www.googleapis.com/oauth2/v3/certs') return Response.json({ keys: [jwk] });
    if (url === 'https://oauth2.googleapis.com/token') {
      const code = new URLSearchParams(String(init?.body)).get('code')!;
      const profile = claims.get(code);
      if (!profile) return Response.json({ error: 'invalid_grant' }, { status: 400 });
      const now = Math.floor(Date.now() / 1000);
      const data = [
        { alg: 'RS256', kid: 'synthetic-key', typ: 'JWT' },
        {
          iss: 'https://accounts.google.com',
          aud: clientId,
          sub: profile.sub,
          iat: now,
          exp: now + 3600,
          email: profile.email,
          email_verified: profile.verified,
          name: 'Synthetic parent',
          picture: 'https://example.test/private-avatar',
        },
      ]
        .map((part) => Buffer.from(JSON.stringify(part)).toString('base64url'))
        .join('.');
      const token = `${data}.${sign('RSA-SHA256', Buffer.from(data), privateKey).toString('base64url')}`;
      return Response.json({
        access_token: 'synthetic-access-token',
        id_token: token,
        token_type: 'Bearer',
        expires_in: 3600,
      });
    }
    throw new Error('Unexpected network request in isolated OAuth test');
  });
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await db?.close();
});
beforeEach(async () => {
  // Each case has a separate rate-limit budget in this owned disposable DB.
  await db.auth.query('DELETE FROM auth.rate_limit');
  httpRuntime = { identity, origin, mode: 'google' };
});

describe('Google identity: real callback/PG with synthetic provider transport', () => {
  it('keeps unconfigured auth closed and allows only the reviewed external HTTP endpoints', async () => {
    httpRuntime = null;
    const unavailable = await GET(new Request(`${origin}/api/auth/get-session`));
    expect(unavailable.status).toBe(503);
    expect(unavailable.headers.get('cache-control')).toBe('no-store');
    expect(unavailable.headers.get('x-request-id')).toBeTruthy();
    httpRuntime = { identity, origin, mode: 'google' };
    expect((await GET(new Request(`${origin}/api/auth/list-accounts`))).status).toBe(404);
    expect(
      (await POST(new Request(`${origin}/api/auth/sign-up/email`, { method: 'POST' }))).status,
    ).toBe(404);
    for (const extra of [
      { scopes: ['email', 'profile', 'openid', 'drive'] },
      { idToken: { token: 'forged' } },
      { callbackURL: 'https://foreign.example.test/' },
    ]) {
      expect(
        (
          await POST(
            new Request(`${origin}/api/auth/sign-in/social`, {
              method: 'POST',
              headers: { origin, 'content-type': 'application/json' },
              body: JSON.stringify({
                provider: 'google',
                callbackURL: `${origin}/auth/sign-in`,
                ...extra,
              }),
            }),
          )
        ).status,
      ).toBe(422);
    }
    expect(
      (
        await POST(
          new Request(`${origin}/api/auth/sign-in/social`, {
            method: 'POST',
            headers: { origin: 'https://foreign.example.test', 'content-type': 'application/json' },
            body: '{}',
          }),
        )
      ).status,
    ).toBe(403);
    const allowed = await POST(
      new Request(`${origin}/api/auth/sign-in/social`, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ provider: 'google', callbackURL: `${origin}/auth/sign-in` }),
      }),
    );
    expect(allowed.status).toBe(200);
    expect(allowed.headers.get('cache-control')).toBe('no-store');
  });
  it('requests only basic identity with state, PKCE and the canonical callback', async () => {
    const response = await start();
    expect(response.status).toBe(200);
    const url = new URL((await response.json()).url);
    expect(url.origin).toBe('https://accounts.google.com');
    expect(url.searchParams.get('redirect_uri')).toBe(`${origin}/api/auth/callback/google`);
    expect(url.searchParams.get('scope')?.split(' ').sort()).toEqual([
      'email',
      'openid',
      'profile',
    ]);
    expect(url.searchParams.get('access_type')).toBe('online');
    expect(url.searchParams.get('prompt')).toBe('select_account');
    expect(url.searchParams.get('include_granted_scopes')).toBeNull();
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('code_challenge')).toBeTruthy();
    expect(url.searchParams.get('state')).toBeTruthy();
    expect(response.headers.get('set-cookie')).toContain('Secure');
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
  });
  it('rejects foreign callbacks, missing state cookies and direct ID-token sign-in', async () => {
    expect((await start({ callbackURL: 'https://attacker.example.test/' })).status).toBe(403);
    const count = providerCalls.length;
    const badState = await identity.handler(
      new Request(`${origin}/api/auth/callback/google?state=forged&code=forged`),
    );
    expect(badState.status).toBe(302);
    expect(badState.headers.get('location')).toContain('error=');
    expect(providerCalls).toHaveLength(count);
    expect((await start({ idToken: { token: 'forged' } })).status).toBeGreaterThanOrEqual(400);
  });
  it('creates a verified parent session without retaining provider tokens and rejects replay', async () => {
    const { response, url, headers } = await callback('google-parent@example.test');
    expect(response.headers.get('location')).toBe(`${origin}/parent`);
    const sessionHeaders = new Headers({ cookie: cookies(response) });
    const actor = await resolveParent(identity, sessionHeaders);
    const stored = await db.auth.query('SELECT email_verified,image FROM auth."user" WHERE id=$1', [
      actor.parentId,
    ]);
    expect(stored.rows[0]).toEqual({ email_verified: true, image: null });
    const account = (
      await db.auth.query(
        'SELECT access_token,id_token,refresh_token FROM auth.account WHERE user_id=$1',
        [actor.parentId],
      )
    ).rows[0];
    expect(account.access_token).toBeNull();
    expect(account.id_token).toBeNull();
    expect(account.refresh_token).toBeNull();
    const replay = await identity.handler(new Request(url, { headers }));
    expect(replay.headers.get('location')).toContain('error=');
    const repeated = await callback('google-parent@example.test');
    const repeatedHeaders = new Headers({ cookie: cookies(repeated.response) });
    expect((await resolveParent(identity, repeatedHeaders)).parentId).toBe(actor.parentId);
    const retained = (
      await db.auth.query(
        'SELECT access_token,id_token,refresh_token FROM auth.account WHERE user_id=$1',
        [actor.parentId],
      )
    ).rows[0];
    expect(retained).toEqual({ access_token: null, id_token: null, refresh_token: null });
    vi.stubEnv('RUQIO_ENV', 'production');
    try {
      expect(
        (
          await readCurrentFamily(
            new Request(`${origin}/api/v1/families/current`, { headers: repeatedHeaders }),
          )
        ).status,
      ).toBe(503);
    } finally {
      vi.unstubAllEnvs();
    }
    const logout = await POST(
      new Request(`${origin}/api/auth/sign-out`, {
        method: 'POST',
        headers: { origin, cookie: cookies(repeated.response), 'content-type': 'application/json' },
        body: '{}',
      }),
    );
    expect(logout.status).toBe(200);
    await expect(resolveParent(identity, repeatedHeaders)).rejects.toThrow('Access denied');
  });
  it('rejects an unverified Google email before provisioning a user/session', async () => {
    const { response } = await callback('unverified-google@example.test', false);
    expect(response.status).toBe(403);
    expect(
      (
        await db.auth.query('SELECT id FROM auth."user" WHERE email=$1', [
          'unverified-google@example.test',
        ])
      ).rowCount,
    ).toBe(0);
    await expect(
      resolveParent(identity, new Headers({ cookie: cookies(response) })),
    ).rejects.toThrow('Access denied');
  });
  it('links only a locally verified matching email and preserves its parent ID', async () => {
    for (const verified of [false, true]) {
      const email = `link-${verified}@example.test`;
      const registration = await localIdentity.api.signUpEmail({
        body: { email, password: 'Synthetic-password-904', name: 'Synthetic parent' },
      });
      if (verified) {
        const message = mail.find((value) => value.to === email)!;
        await localIdentity.api.verifyEmail({
          query: { token: new URL(message.url).searchParams.get('token')! },
        });
      }
      const { response } = await callback(email);
      if (!verified) {
        expect(response.headers.get('location')).toContain('error=');
        expect(
          (
            await db.auth.query('SELECT id FROM auth.account WHERE user_id=$1 AND provider_id=$2', [
              registration.user.id,
              'google',
            ])
          ).rowCount,
        ).toBe(0);
      } else {
        expect(response.headers.get('location')).toBe(`${origin}/parent`);
        const actor = await resolveParent(identity, new Headers({ cookie: cookies(response) }));
        expect(actor.parentId).toBe(registration.user.id);
      }
    }
  });
  it('keeps email/password registration and login disabled in Google-only mode', async () => {
    for (const route of ['sign-up/email', 'sign-in/email']) {
      const response = await identity.handler(
        new Request(`${origin}/api/auth/${route}`, {
          method: 'POST',
          headers: { origin, 'content-type': 'application/json' },
          body: JSON.stringify({
            email: 'disabled@example.test',
            password: 'Synthetic-password-904',
            name: 'Synthetic parent',
          }),
        }),
      );
      expect(response.status).toBeGreaterThanOrEqual(400);
    }
    expect(
      (await db.auth.query('SELECT id FROM auth."user" WHERE email=$1', ['disabled@example.test']))
        .rowCount,
    ).toBe(0);
  });
  it('delivers reset mail only through the local transport and refuses Google-mode mail fallback', async () => {
    const email = 'mail-boundary@example.test';
    await localIdentity.api.signUpEmail({
      body: { email, password: 'Synthetic-password-904', name: 'Synthetic parent' },
    });
    await localIdentity.api.requestPasswordReset({
      body: { email, redirectTo: `${origin}/auth/sign-in` },
    });
    expect(mail.some((message) => message.to === email && message.kind === 'reset')).toBe(true);
    const sent = mail.length;
    await expect(
      identity.api.sendVerificationEmail({
        body: { email, callbackURL: `${origin}/auth/sign-in` },
      }),
    ).rejects.toThrow('Email transport unavailable');
    expect(mail).toHaveLength(sent);
  });
});
