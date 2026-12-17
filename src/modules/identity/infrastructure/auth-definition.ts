import { betterAuth } from 'better-auth';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

// Schema-generation definition only. Runtime uses a separately configured instance.
export const auth = betterAuth({
  appName: 'Ruqio',
  baseURL: 'http://127.0.0.1:3108',
  rateLimit: { enabled: true, storage: 'database', window: 60, max: 120 },
  database: drizzleAdapter(drizzle(new Pool()), { provider: 'pg', transaction: true }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    requireEmailVerification: true,
  },
  plugins: [twoFactor()],
});
