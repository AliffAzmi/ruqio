import EmbeddedPostgres from 'embedded-postgres';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:net';
import path from 'node:path';
import { Pool, type PoolClient, type PoolConfig } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

export async function startTestDatabase(
  options: { beforeStop?: (openClients: number) => void } = {},
) {
  await mkdir('.local', { recursive: true });
  const directory = await mkdtemp(path.resolve('.local/foundation-test-'));
  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No test port');
  const port = address.port;
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  const password = randomBytes(32).toString('hex');
  const logs: string[] = [];
  const pg = new EmbeddedPostgres({
    databaseDir: path.join(directory, 'data'),
    port,
    user: 'ruqio_test_root',
    password,
    initdbFlags: ['--no-locale', '--encoding=UTF8'],
    authMethod: 'scram-sha-256',
    persistent: false,
    autoRehydrateSymlinks: true,
    postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: () => {},
    onError: (error) => logs.push(String(error)),
  });
  const pools: Pool[] = [];
  const clients = new Set<PoolClient>();
  const drained: Promise<void>[] = [];
  const asynchronousFailures = new Set<string>();
  function recordConnectionFailure(error: Error & { code?: string }) {
    // pg's emitted errors can contain the entire client, including its password.
    // Preserve a failing signal without handing raw driver objects to the test reporter.
    asynchronousFailures.add(error.code ?? 'CONNECTION_ERROR');
  }
  function makePool(config: PoolConfig) {
    const pool = new Pool(config);
    pool.on('error', recordConnectionFailure);
    pool.on('connect', (client) => {
      clients.add(client);
      client.on('error', recordConnectionFailure);
      drained.push(
        new Promise<void>((resolve) =>
          client.once('end', () => {
            clients.delete(client);
            resolve();
          }),
        ),
      );
    });
    pools.push(pool);
    return pool;
  }
  async function drainPools() {
    await Promise.all(pools.map((pool) => pool.end()));
    // pg-pool removes clients from its list before their socket-end callback.
    // Wait for the public end events before SIGINT stops the owned server.
    await Promise.all(drained);
  }
  try {
    const previousMask = process.umask(0o077);
    try {
      await pg.initialise();
    } finally {
      process.umask(previousMask);
    }
    await pg.start();
    const config = { host: '127.0.0.1', port, database: 'postgres', password };
    const admin = makePool({ ...config, user: 'ruqio_test_root' });
    // Exercise managed-provider ownership semantics without local SUPERUSER shortcuts.
    await admin.query(
      `CREATE ROLE verification_schema_owner LOGIN CREATEROLE CREATEDB NOSUPERUSER NOBYPASSRLS PASSWORD '${password}'`,
    );
    await admin.query('ALTER DATABASE postgres OWNER TO verification_schema_owner');
    const installer = makePool({ ...config, user: 'verification_schema_owner', max: 1 });
    await migrate(drizzle(installer), { migrationsFolder: 'drizzle/migrations' });
    // Replay is an intentional migration-journal test.
    await migrate(drizzle(installer), { migrationsFolder: 'drizzle/migrations' });
    const runtime: Record<string, Pool> = {};
    for (const role of ['auth', 'app', 'worker', 'admin', 'backup']) {
      // Values are generated hex; identifiers come exclusively from this fixed list.
      await admin.query(`ALTER ROLE ruqio_${role} PASSWORD '${password}'`);
      runtime[role] = makePool({ ...config, user: `ruqio_${role}`, max: 4 });
    }
    return {
      urls: Object.fromEntries(
        ['auth', 'app', 'worker'].map((role) => [
          role,
          `postgresql://ruqio_${role}:${password}@127.0.0.1:${port}/postgres`,
        ]),
      ),
      admin,
      app: runtime.app,
      auth: runtime.auth,
      worker: runtime.worker,
      adminRole: runtime.admin,
      async close() {
        await drainPools();
        try {
          options.beforeStop?.(clients.size);
        } finally {
          await pg.stop();
          await rm(directory, { recursive: true, force: true });
        }
        if (asynchronousFailures.size)
          throw new Error(
            `Disposable PostgreSQL connection failure: ${[...asynchronousFailures].join(', ')}`,
          );
      },
    };
  } catch (error) {
    await drainPools();
    await pg.stop().catch(() => {});
    await rm(directory, { recursive: true, force: true });
    throw new Error(
      `Disposable PostgreSQL fixture failed: ${error instanceof Error ? error.message : 'unknown error'} ${logs.at(-1) ?? ''}`.replaceAll(
        password,
        '[REDACTED]',
      ),
    );
  }
}
