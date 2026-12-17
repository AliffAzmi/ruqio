import { Pool } from 'pg';
import { readFile } from 'node:fs/promises';
import { projectOutbox } from './outbox';
async function main() {
  if (process.env.RUQIO_ENV && !['local', 'test'].includes(process.env.RUQIO_ENV))
    throw new Error('Worker environment disabled');
  let url = process.env.RUQIO_WORKER_DATABASE_URL;
  if (!url) {
    const local = JSON.parse(await readFile('.local/runtime.json', 'utf8'));
    if (!/^[a-f0-9]{64}$/.test(local.worker)) throw new Error('Invalid local worker configuration');
    url = `postgresql://ruqio_worker:${local.worker}@127.0.0.1:55438/postgres`;
  }
  const parsed = new URL(url);
  if (
    !['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname) ||
    parsed.username !== 'ruqio_worker'
  )
    throw new Error('Local restricted worker connection required');
  const pool = new Pool({ connectionString: url, max: 4 });
  let stopped = false;
  pool.on('error', () => console.error('Worker database interrupted'));
  const stop = () => {
    stopped = true;
  };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try {
    while (!stopped) {
      try {
        await projectOutbox(pool);
      } catch {
        console.error('Worker projection failed; retrying');
      }
      if (!stopped) await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  } finally {
    process.removeListener('SIGINT', stop);
    process.removeListener('SIGTERM', stop);
    await pool.end();
  }
}
void main().catch(() => {
  console.error('Local worker failed to start');
  process.exitCode = 1;
});
