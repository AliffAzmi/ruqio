import 'server-only';
import { Pool } from 'pg';
import { createIdentity } from '@/modules/identity/server';
import { getRuntime } from './runtime';
import { parseGoogleIdentity } from './config/google-identity';

let external: { identity: ReturnType<typeof createIdentity>; origin: string } | undefined;

export function getIdentityRuntime() {
  const local = getRuntime();
  if (local) return { identity: local.identity, origin: local.origin, mode: 'local' as const };
  const config = parseGoogleIdentity(process.env);
  if (!config) return null;
  if (!external) {
    const pool = new Pool({
      connectionString: config.RUQIO_AUTH_DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
      enableChannelBinding: true,
    });
    pool.on('error', () => console.error('Authentication database connection interrupted'));
    pool.on('connect', (client) => {
      client.on('error', () => console.error('Authentication database client interrupted'));
    });
    external = {
      origin: config.BETTER_AUTH_URL,
      identity: createIdentity({
        mode: 'google',
        pool,
        baseURL: config.BETTER_AUTH_URL,
        secret: config.BETTER_AUTH_SECRET,
        google: { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET },
      }),
    };
  }
  return { ...external, mode: 'google' as const };
}
