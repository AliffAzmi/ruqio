import { betterAuth } from 'better-auth';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import * as schema from '@/db/schema/auth';

export type Mail = { to: string; url: string; kind: 'verification' | 'reset' };
export function createIdentity(options: {
  pool: Pool;
  baseURL: string;
  secret: string;
  sendMail: (mail: Mail) => Promise<void>;
}) {
  return betterAuth({
    logger: { disabled: true },
    appName: 'Ruqio',
    baseURL: options.baseURL,
    secret: options.secret,
    trustedOrigins: [new URL(options.baseURL).origin],
    database: drizzleAdapter(drizzle(options.pool, { schema }), {
      provider: 'pg',
      schema,
      transaction: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 1800,
      sendResetPassword: async ({ user, url }) =>
        options.sendMail({ to: user.email, url, kind: 'reset' }),
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, url }) =>
        options.sendMail({ to: user.email, url, kind: 'verification' }),
    },
    session: {
      expiresIn: 30 * 86400,
      updateAge: 86400,
      freshAge: 600,
      cookieCache: { enabled: false },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: 60,
      max: 120,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 60, max: 5 },
      },
    },
    advanced: { useSecureCookies: new URL(options.baseURL).protocol === 'https:' },
    plugins: [twoFactor({ issuer: 'Ruqio' })],
  });
}
export type Identity = ReturnType<typeof createIdentity>;
