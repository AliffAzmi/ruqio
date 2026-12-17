import { startTestDatabase } from '../tests/helpers/database';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
async function main() {
  const db = await startTestDatabase();
  const mail = await mkdtemp(path.resolve('.local/platform-mail-'));
  try {
    const code = await new Promise<number>((resolve, reject) => {
      const child = spawn(
        'pnpm',
        ['exec', 'playwright', 'test', '--config', 'playwright.foundation.config.ts'],
        {
          stdio: 'inherit',
          env: {
            ...process.env,
            RUQIO_ENV: 'test',
            RUQIO_DATABASE_URL: db.urls.app,
            RUQIO_AUTH_DATABASE_URL: db.urls.auth,
            BETTER_AUTH_URL: 'http://127.0.0.1:3109',
            BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
            RUQIO_LOCAL_MAIL_DIRECTORY: mail,
          },
        },
      );
      child.once('error', reject);
      child.once('exit', (code) => resolve(code ?? 1));
    });
    process.exitCode = code;
  } finally {
    await db.close();
    await rm(mail, { recursive: true, force: true });
  }
}
void main().catch(() => {
  console.error('Local platform verification failed');
  process.exitCode = 1;
});
