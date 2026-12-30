import { describe, expect, it } from 'vitest';
import { parseGoogleIdentity } from '../src/server/config/google-identity';
import { googleSignInBody } from '../src/modules/identity/contracts';

const valid = {
  RUQIO_ENV: 'production',
  RUQIO_GOOGLE_SIGN_IN_ENABLED: 'true',
  BETTER_AUTH_URL: 'https://ruqio.aliffazmi.com',
  BETTER_AUTH_SECRET: 'synthetic-secret-'.repeat(3),
  GOOGLE_CLIENT_ID: 'synthetic-client.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: 'synthetic-provider-secret',
  RUQIO_AUTH_DATABASE_URL:
    'postgresql://ruqio_auth:synthetic-password@ep-example-pooler.c-7.ap-southeast-1.aws.neon.tech/neondb?sslmode=verify-full',
};
describe('external Google-only identity configuration', () => {
  it('permits only the reviewed redirect flow without client-selected scopes or tokens', () => {
    const body = { provider: 'google', callbackURL: 'https://ruqio.aliffazmi.com/auth/sign-in' };
    expect(googleSignInBody.safeParse(body).success).toBe(true);
    for (const extra of [
      { provider: 'github' },
      { callbackURL: 'https://foreign.example.test/' },
      { scopes: ['https://www.googleapis.com/auth/drive'] },
      { additionalParams: { access_type: 'offline' } },
      { idToken: { token: 'forged' } },
    ])
      expect(googleSignInBody.safeParse({ ...body, ...extra }).success).toBe(false);
  });
  it('requires the explicit production-only opt-in', () => {
    expect(parseGoogleIdentity({})).toBeNull();
    for (const RUQIO_ENV of ['local', 'test', 'preview', 'staging'])
      expect(parseGoogleIdentity({ ...valid, RUQIO_ENV })).toBeNull();
    for (const RUQIO_GOOGLE_SIGN_IN_ENABLED of [undefined, '', 'false', 'TRUE'])
      expect(parseGoogleIdentity({ ...valid, RUQIO_GOOGLE_SIGN_IN_ENABLED })).toBeNull();
    expect(Object.isFrozen(parseGoogleIdentity(valid))).toBe(true);
  });
  it('fails closed for absent or malformed credentials and a different base URL', () => {
    for (const key of [
      'BETTER_AUTH_URL',
      'BETTER_AUTH_SECRET',
      'GOOGLE_CLIENT_ID',
      'GOOGLE_CLIENT_SECRET',
      'RUQIO_AUTH_DATABASE_URL',
    ])
      expect(parseGoogleIdentity({ ...valid, [key]: 'invalid' })).toBeNull();
  });
  it('requires the restricted auth role and verified pooled Singapore TLS', () => {
    for (const replacement of [
      ['postgresql:', 'http:'],
      ['ruqio_auth:', 'neondb_owner:'],
      [':synthetic-password@', '@'],
      ['-pooler.', '.'],
      ['ap-southeast-1', 'us-east-1'],
      ['/neondb?', '/other?'],
      ['sslmode=verify-full', 'sslmode=require'],
      ['sslmode=verify-full', 'sslmode=verify-full&ssl=false'],
      ['/neondb?', ':5555/neondb?'],
      ['sslmode=verify-full', 'sslmode=verify-full#fragment'],
    ])
      expect(
        parseGoogleIdentity({
          ...valid,
          RUQIO_AUTH_DATABASE_URL: valid.RUQIO_AUTH_DATABASE_URL.replace(
            replacement[0],
            replacement[1],
          ),
        }),
      ).toBeNull();
    expect(
      parseGoogleIdentity({
        ...valid,
        RUQIO_AUTH_DATABASE_URL: valid.RUQIO_AUTH_DATABASE_URL.replace('/neondb?', ':5432/neondb?'),
      }),
    ).not.toBeNull();
  });
});
