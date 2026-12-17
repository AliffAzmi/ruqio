import EmbeddedPostgres from 'embedded-postgres';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { projectOutbox } from '../src/worker/outbox';

async function main() {
  process.umask(0o077);
  if (process.env.RUQIO_ENV && !['local', 'test'].includes(process.env.RUQIO_ENV))
    throw new Error('Local launcher only');
  await mkdir('.local', { recursive: true, mode: 0o700 });
  let config: { admin: string; auth: string; app: string; worker: string; secret: string };
  try {
    config = JSON.parse(await readFile('.local/runtime.json', 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    const token = () => randomBytes(32).toString('hex');
    config = { admin: token(), auth: token(), app: token(), worker: token(), secret: token() };
    await writeFile('.local/runtime.json', JSON.stringify(config), { mode: 0o600, flag: 'wx' });
  }
  const port = 55438;
  const database = new EmbeddedPostgres({
    databaseDir: path.resolve('.local/postgres17'),
    port,
    user: 'ruqio_local_root',
    password: config.admin,
    authMethod: 'scram-sha-256',
    persistent: true,
    autoRehydrateSymlinks: true,
    initdbFlags: ['--no-locale', '--encoding=UTF8'],
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: () => {},
    onError: () => {},
  });
  let started = false;
  let admin: Pool | undefined,
    worker: Pool | undefined,
    timer: ReturnType<typeof setTimeout> | undefined,
    stopping = false;
  try {
    try {
      await access('.local/postgres17/PG_VERSION');
    } catch {
      await database.initialise();
    }
    await database.start();
    started = true;
    admin = new Pool({
      host: '127.0.0.1',
      port,
      database: 'postgres',
      user: 'ruqio_local_root',
      password: config.admin,
      max: 1,
    });
    admin.on('error', () => {
      console.error('Local administrative connection interrupted');
    });
    await migrate(drizzle(admin), { migrationsFolder: 'drizzle/migrations' });
    for (const role of ['auth', 'app', 'worker'] as const) {
      // Fixed role names and private generated hexadecimal passwords only.
      if (!/^[a-f0-9]{64}$/.test(config[role])) throw new Error('Invalid local role configuration');
      await admin.query(`ALTER ROLE ruqio_${role} PASSWORD '${config[role]}'`);
    }
    const url = (role: 'auth' | 'app' | 'worker') =>
      `postgresql://ruqio_${role}:${config[role]}@127.0.0.1:${port}/postgres`;
    worker = new Pool({ connectionString: url('worker'), max: 4 });
    worker.on('error', () => {
      if (!stopping) console.error('Local worker connection interrupted');
    });
    const poll = async () => {
      if (stopping) return;
      try {
        await projectOutbox(worker!);
      } catch {
        console.error('Local outbox projection failed; retrying');
      }
      if (!stopping) timer = setTimeout(poll, 1000);
    };
    void poll();
    const child = spawn(
      process.execPath,
      ['node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1', '--port', '3000'],
      {
        stdio: 'inherit',
        env: {
          ...process.env,
          RUQIO_ENV: 'local',
          RUQIO_DATABASE_URL: url('app'),
          RUQIO_AUTH_DATABASE_URL: url('auth'),
          BETTER_AUTH_URL: 'http://127.0.0.1:3000',
          BETTER_AUTH_SECRET: config.secret,
        },
      },
    );
    const stop = () => {
      stopping = true;
      if (timer) clearTimeout(timer);
      child.kill('SIGTERM');
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    console.log('Local Ruqio: http://127.0.0.1:3000 (synthetic data only)');
    try {
      await new Promise<void>((resolve, reject) => {
        child.once('error', reject);
        child.once('exit', () => resolve());
      });
    } finally {
      process.removeListener('SIGINT', stop);
      process.removeListener('SIGTERM', stop);
    }
  } finally {
    stopping = true;
    if (timer) clearTimeout(timer);
    await worker?.end();
    await admin?.end();
    if (started) await database.stop().catch(() => {});
  }
}
void main().catch(() => {
  console.error('Local platform failed to start. No external database was used.');
  process.exitCode = 1;
});
