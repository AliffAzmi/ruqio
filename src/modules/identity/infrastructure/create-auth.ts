import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import * as schema from '@/db/schema/auth';

export type Mail = { to: string; url: string; kind: 'verification' | 'reset' };
type GoogleCredentials = { clientId: string; clientSecret: string };
type IdentityOptions = {
  pool: Pool;
  baseURL: string;
  secret: string;
} & (
  | {
      mode?: 'local';
      sendMail: (mail: Mail) => Promise<void>;
      google?: GoogleCredentials;
    }
  | { mode: 'google'; google: GoogleCredentials; sendMail?: never }
);
export function createIdentity(options: IdentityOptions) {
  const emailEnabled = options.mode !== 'google';
  const deliver = async (mail: Mail) => {
    if (!emailEnabled || !options.sendMail) throw new Error('Email transport unavailable');
    await options.sendMail(mail);
  };
  return betterAuth({
    logger: { disabled: true },
    appName: 'Ruqio',
    baseURL: options.baseURL,
    secret: options.secret,
    onAPIError: { errorURL: new URL('/auth/sign-in', options.baseURL).toString() },
    trustedOrigins: [new URL(options.baseURL).origin],
    database: drizzleAdapter(drizzle(options.pool, { schema }), {
      provider: 'pg',
      schema,
      transaction: true,
    }),
    emailAndPassword: {
      enabled: emailEnabled,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 1800,
      sendResetPassword: async ({ user, url }) => deliver({ to: user.email, url, kind: 'reset' }),
    },
    emailVerification: {
      sendOnSignUp: emailEnabled,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, url }) =>
        deliver({ to: user.email, url, kind: 'verification' }),
    },
    socialProviders: options.google
      ? {
          google: {
            ...options.google,
            prompt: 'select_account',
            accessType: 'online',
            includeGrantedScopes: false,
            disableIdTokenSignIn: true,
            mapProfileToUser: (profile) => {
              // Only provider-verified email may establish a parent identity.
              if (profile.email_verified !== true)
                throw new APIError('FORBIDDEN', { message: 'Verified email required' });
              return { image: undefined };
            },
          },
        }
      : {},
    account: {
      encryptOAuthTokens: true,
      storeStateStrategy: 'database',
      skipStateCookieCheck: false,
      storeAccountCookie: false,
      accountLinking: {
        enabled: true,
        requireLocalEmailVerified: true,
        allowDifferentEmails: false,
      },
    },
    databaseHooks: {
      account: {
        create: {
          before: async (account) => ({
            data: {
              ...account,
              accessToken: undefined,
              refreshToken: undefined,
              idToken: undefined,
            },
          }),
        },
        update: {
          before: async (account) => ({
            data: {
              ...account,
              accessToken: undefined,
              refreshToken: undefined,
              idToken: undefined,
            },
          }),
        },
      },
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
    advanced: {
      useSecureCookies: new URL(options.baseURL).protocol === 'https:',
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
    plugins: [twoFactor({ issuer: 'Ruqio' })],
  });
}
export type Identity = ReturnType<typeof createIdentity>;
