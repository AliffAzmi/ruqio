import 'server-only';
import { Pool } from 'pg';
import { z } from 'zod';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createIdentity } from '@/modules/identity/server';
import { parseEnvironment } from './config/environment';

const configSchema = z.object({
  RUQIO_DATABASE_URL: z.url(),
  RUQIO_AUTH_DATABASE_URL: z.url(),
  BETTER_AUTH_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
});
let runtime: ReturnType<typeof build> | undefined;
function build(config: z.infer<typeof configSchema>) {
  const app = new Pool({ connectionString: config.RUQIO_DATABASE_URL, max: 8 });
  const auth = new Pool({ connectionString: config.RUQIO_AUTH_DATABASE_URL, max: 4 });
  app.on('error', () => {
    console.error('Application database connection interrupted');
  });
  auth.on('error', () => {
    console.error('Authentication database connection interrupted');
  });
  const identity = createIdentity({
    pool: auth,
    baseURL: config.BETTER_AUTH_URL,
    secret: config.BETTER_AUTH_SECRET,
    sendMail: async (mail) => {
      const directory = path.resolve(process.env.RUQIO_LOCAL_MAIL_DIRECTORY ?? '.local/mail');
      const local = path.resolve('.local') + path.sep;
      if (!directory.startsWith(local)) throw new Error('Invalid local mail directory');
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await writeFile(path.join(directory, `${randomUUID()}.json`), JSON.stringify(mail), {
        mode: 0o600,
        flag: 'wx',
      });
    },
  });
  return { app, auth, identity, origin: new URL(config.BETTER_AUTH_URL).origin };
}
export function getRuntime() {
  const env = parseEnvironment(process.env);
  // Local/test transport only. No silent delivery fallback for external environments.
  if (!['local', 'test'].includes(env.RUQIO_ENV)) return null;
  const config = configSchema.safeParse(process.env);
  if (!config.success) return null;
  for (const value of [
    config.data.RUQIO_DATABASE_URL,
    config.data.RUQIO_AUTH_DATABASE_URL,
    config.data.BETTER_AUTH_URL,
  ]) {
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(value).hostname)) return null;
  }
  if (
    new URL(config.data.RUQIO_DATABASE_URL).username !== 'ruqio_app' ||
    new URL(config.data.RUQIO_AUTH_DATABASE_URL).username !== 'ruqio_auth'
  )
    return null;
  runtime ??= build(config.data);
  return runtime;
}
