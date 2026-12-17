import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { Pool, type PoolClient } from 'pg';
import { v7 as uuidv7 } from 'uuid';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

function makePool(url: URL, max = 1) {
  const pool = new Pool({ connectionString: url.toString(), max, connectionTimeoutMillis: 15000 });
  pool.on('error', () => {});
  pool.on('connect', (client) => client.on('error', () => {}));
  return pool;
}
async function main() {
  const manifest = JSON.parse(await readFile('infra/neon-verification.json', 'utf8'));
  const privateFile = '.local/neon-s08-verification.json';
  const config = JSON.parse(await readFile(privateFile, 'utf8'));
  if (
    manifest.production !== false ||
    manifest.organizationPlanConfirmed !== 'free' ||
    config.projectId !== manifest.projectId ||
    config.branchId !== manifest.verificationBranchId ||
    config.branchId === manifest.baselineBranchId ||
    config.databaseName !== manifest.databaseName
  )
    throw new Error('Verification target mismatch');
  const direct = new URL(config.ownerDirectUrl);
  if (
    direct.hostname.includes('-pooler') ||
    decodeURIComponent(direct.username) !== 'ruqio_verification_owner' ||
    direct.pathname !== `/${manifest.databaseName}`
  )
    throw new Error('Unsafe migration connection');
  direct.searchParams.set('sslmode', 'verify-full');
  const owner = makePool(direct),
    pools = [owner];
  const checks: Array<{ name: string; pass: true }> = [];
  const result: Record<string, unknown> = {
    projectId: manifest.projectId,
    branchId: manifest.verificationBranchId,
    production: false,
    checks,
  };
  let phase = 'migration';
  const pass = (name: string) => checks.push({ name, pass: true });
  const savePrivate = () => writeFile(privateFile, JSON.stringify(config), { mode: 0o600 });
  try {
    const identity = await owner.query(
      "SELECT current_user,current_database(),current_setting('server_version') AS version,rolsuper,rolcreaterole,rolbypassrls FROM pg_roles WHERE rolname=current_user",
    );
    result.migrationIdentity = identity.rows[0];
    assert.equal(identity.rows[0].rolsuper, false);
    await migrate(drizzle(owner), { migrationsFolder: 'drizzle/migrations' });
    await migrate(drizzle(owner), { migrationsFolder: 'drizzle/migrations' });
    result.migrations = 'pass';
    result.migrationCount = (
      await owner.query('SELECT count(*)::int AS count FROM drizzle.__drizzle_migrations')
    ).rows[0].count;
    const tables = await owner.query(
      "SELECT count(*)::int AS count FROM pg_tables WHERE schemaname IN ('auth','app','billing','ops','audit')",
    );
    result.tables = tables.rows[0].count;
    assert.equal(tables.rows[0].count, 20);
    pass('Direct TLS migration and journal replay');
    phase = 'runtime role provisioning';
    const settings = (
      await owner.query(
        "SELECT name,setting FROM pg_settings WHERE name IN ('pg_stat_statements.track','log_statement','log_min_error_statement')",
      )
    ).rows;
    const setting = Object.fromEntries(settings.map((row) => [row.name, row.setting]));
    assert.equal(setting['pg_stat_statements.track'], 'top');
    assert.equal(setting.log_statement, 'none');
    assert.equal(setting.log_min_error_statement, 'panic');
    config.pendingRolePasswords = Object.fromEntries(
      ['auth', 'app', 'worker', 'admin', 'backup'].map((role) => [
        role,
        randomBytes(32).toString('hex'),
      ]),
    );
    await savePrivate();
    const provisioning = await owner.connect();
    try {
      await provisioning.query('BEGIN');
      for (const role of ['auth', 'app', 'worker', 'admin', 'backup']) {
        // Bind values stay out of query text. With verified track=top, only this fixed
        // DO source is recorded; its nested utility does not include a literal secret.
        await provisioning.query(
          "SELECT set_config('ruqio.provision_role',$1,true),set_config('ruqio.provision_password',$2,true)",
          [`ruqio_${role}`, config.pendingRolePasswords[role]],
        );
        await provisioning.query(
          "DO $$ BEGIN EXECUTE format('ALTER ROLE %I PASSWORD %L',current_setting('ruqio.provision_role'),current_setting('ruqio.provision_password')); END $$",
        );
      }
      await provisioning.query('COMMIT');
    } catch (error) {
      await provisioning.query('ROLLBACK');
      throw error;
    } finally {
      provisioning.release();
    }
    config.rolePasswords = config.pendingRolePasswords;
    delete config.pendingRolePasswords;
    await savePrivate();
    const statsUrl = new URL(direct);
    statsUrl.pathname = '/postgres';
    const stats = makePool(statsUrl);
    pools.push(stats);
    const oldCommands = await stats.query(
      'SELECT userid,dbid,queryid FROM pg_stat_statements WHERE userid=(SELECT oid FROM pg_roles WHERE rolname=current_user) AND dbid=(SELECT oid FROM pg_database WHERE datname=$1) AND query ~* $2',
      [
        manifest.databaseName,
        '^ALTER[[:space:]]+ROLE[[:space:]]+ruqio_(auth|app|worker|admin|backup)[[:space:]]+(WITH[[:space:]]+)?PASSWORD',
      ],
    );
    // Clear only this utility's prior credential statements on this synthetic branch.
    for (const statement of oldCommands.rows)
      await stats.query('SELECT pg_stat_statements_reset($1::oid,$2::oid,$3::bigint)', [
        statement.userid,
        statement.dbid,
        statement.queryid,
      ]);
    for (const password of Object.values(config.rolePasswords) as string[]) {
      const matches = await stats.query(
        'SELECT count(*)::int AS count FROM pg_stat_statements WHERE position($1 in query)>0',
        [password],
      );
      assert.equal(
        matches.rows[0].count,
        0,
        'Active verification credential found in query statistics',
      );
    }
    result.credentialHistory = {
      removedPriorUtilityStatements: oldCommands.rows.length,
      activePasswordMatches: 0,
      provisioning: 'parameter-bound transaction-local values; fixed top-level DO',
    };
    pass('Active verification credentials absent from statement history');
    const roles = await owner.query(
      "SELECT rolname,rolsuper,rolbypassrls,pg_has_role(oid,'neon_superuser','MEMBER') AS neon_admin FROM pg_roles WHERE rolname IN ('ruqio_migrator','ruqio_bootstrap','ruqio_auth','ruqio_app','ruqio_worker','ruqio_admin','ruqio_backup') ORDER BY rolname",
    );
    assert.equal(roles.rows.length, 7);
    assert(roles.rows.every((row) => !row.rolsuper && !row.rolbypassrls && !row.neon_admin));
    result.runtimeRoles = roles.rows;
    pass('Runtime roles are non-superuser/non-bypass and not Neon administrators');
    const tenantTables = await owner.query(
      "SELECT n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity,pg_get_userbyid(c.relowner) AS owner FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('app','billing','ops','audit') AND c.relkind='r'",
    );
    assert.equal(tenantTables.rows.length, 12);
    assert(
      tenantTables.rows.every(
        (row) => row.relrowsecurity && row.relforcerowsecurity && row.owner === 'ruqio_migrator',
      ),
    );
    pass('FORCE RLS and non-runtime ownership on protected tables');
    const roleUrl = (role: string, pooled: boolean) => {
      const url = new URL(direct);
      url.username = `ruqio_${role}`;
      url.password = config.rolePasswords[role];
      if (pooled) {
        const labels = url.hostname.split('.');
        labels[0] += '-pooler';
        url.hostname = labels.join('.');
      }
      return url;
    };
    const app = makePool(roleUrl('app', true), 4),
      auth = makePool(roleUrl('auth', true)),
      admin = makePool(roleUrl('admin', true));
    pools.push(app, auth, admin);
    phase = 'pooled connectivity';
    const lease = await app.connect();
    try {
      const socket = (
        lease as unknown as { connection: { stream: { encrypted: boolean; authorized: boolean } } }
      ).connection.stream;
      assert.equal(socket.encrypted, true);
      assert.equal(socket.authorized, true);
      const backend = (await lease.query('SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()'))
        .rows[0];
      result.pooledTls = {
        sslMode: 'verify-full',
        clientEncrypted: socket.encrypted,
        certificateAuthorized: socket.authorized,
        proxyBackendReportsSsl: backend.ssl,
      };
    } finally {
      lease.release();
    }
    pass('Restricted app role authenticates through TLS pooler');
    async function scope<T>(
      parent: string | undefined,
      family: string | undefined,
      operation: (client: PoolClient) => Promise<T>,
      commit = true,
    ) {
      const client = await app.connect();
      let broken = false;
      try {
        await client.query('BEGIN');
        await client.query(
          "SELECT set_config('ruqio.parent_id',$1,true),set_config('ruqio.family_id',$2,true)",
          [parent ?? '', family ?? ''],
        );
        const value = await operation(client);
        await client.query(commit ? 'COMMIT' : 'ROLLBACK');
        return value;
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch {
          broken = true;
        }
        throw error;
      } finally {
        client.release(broken);
      }
    }
    async function denial(name: string, operation: () => Promise<unknown>, code = '42501') {
      let denied = false;
      try {
        await operation();
      } catch (error) {
        assert.equal((error as { code?: string }).code, code);
        denied = true;
      }
      assert(denied, `${name}: unexpectedly permitted`);
      pass(name);
    }
    phase = 'synthetic fixtures';
    if (!config.fixtures) {
      assert.equal(
        (await owner.query('SELECT count(*)::int AS count FROM auth."user"')).rows[0].count,
        0,
        'Refusing to seed an unrecognized populated target',
      );
      config.fixtures = Array.from({ length: 2 }, () => ({
        parent: uuidv7(),
        family: uuidv7(),
        child: uuidv7(),
      }));
      await savePrivate();
    }
    for (const [index, fixture] of (
      config.fixtures as Array<{ parent: string; family: string; child: string }>
    ).entries()) {
      await owner.query(
        'INSERT INTO auth."user"(id,name,email,email_verified) VALUES($1,$2,$3,true) ON CONFLICT(id) DO NOTHING',
        [fixture.parent, 'Synthetic Neon parent', `${fixture.parent}@example.test`],
      );
      const existing = await owner.query('SELECT owner_parent_id FROM app.family WHERE id=$1', [
        fixture.family,
      ]);
      if (existing.rowCount) {
        assert.equal(existing.rows[0].owner_parent_id, fixture.parent);
        continue;
      }
      await scope(fixture.parent, undefined, async (client) => {
        await client.query('SELECT app.bootstrap_family($1,$2,$3,$4)', [
          fixture.family,
          `Synthetic Neon ${index}`,
          'Asia/Kuala_Lumpur',
          'en-MY',
        ]);
        await client.query(
          'INSERT INTO app.child(family_id,id,nickname,age_band,avatar_id) VALUES($1,$2,$3,$4,$5)',
          [fixture.family, fixture.child, `Fixture ${index}`, '6-9', 'starter-sprout'],
        );
        await client.query('INSERT INTO app.wallet(family_id,child_id) VALUES($1,$2)', [
          fixture.family,
          fixture.child,
        ]);
      });
    }
    const [a, b] = config.fixtures as Array<{ parent: string; family: string; child: string }>;
    const read = (client: PoolClient) => client.query('SELECT id FROM app.child ORDER BY id');
    assert.equal((await scope(a.parent, a.family, read)).rows[0].id, a.child);
    assert.equal((await scope(b.parent, b.family, read)).rows[0].id, b.child);
    pass('Each family sees only its own child through pooler');
    assert.equal((await app.query('SELECT * FROM app.child')).rowCount, 0);
    pass('Missing context fails closed');
    assert.equal((await scope(b.parent, a.family, read)).rowCount, 0);
    pass('Forged family context without membership fails closed');
    await denial('Cross-family write denied', () =>
      scope(b.parent, b.family, (client) =>
        client.query(
          'INSERT INTO app.child(family_id,id,nickname,age_band,avatar_id) VALUES($1,$2,$3,$4,$5)',
          [a.family, uuidv7(), 'Forbidden fixture', '6-9', 'starter-sprout'],
        ),
      ),
    );
    await denial(
      'Cross-family composite foreign key rejected',
      () =>
        owner.query('INSERT INTO app.wallet(family_id,child_id) VALUES($1,$2)', [
          b.family,
          a.child,
        ]),
      '23503',
    );
    await denial('App role cannot read parent credentials', () =>
      app.query('SELECT * FROM auth."user"'),
    );
    await denial('Auth role cannot read child data', () => auth.query('SELECT * FROM app.child'));
    await denial('Unprovisioned admin database role has no child access', () =>
      admin.query('SELECT * FROM app.child'),
    );
    phase = 'pool reuse';
    const pids = new Set<number>();
    await Promise.all(
      Array.from({ length: 24 }, async (_, index) => {
        const mode = index % 4,
          fixture = mode === 0 ? a : b;
        const rows = await scope(
          mode === 3 ? undefined : fixture.parent,
          mode === 2 ? a.family : mode === 3 ? undefined : fixture.family,
          async (client) => {
            pids.add((await client.query('SELECT pg_backend_pid() AS pid')).rows[0].pid);
            return read(client);
          },
          index % 2 === 0,
        );
        assert.equal(rows.rowCount, mode < 2 ? 1 : 0);
        if (mode < 2) assert.equal(rows.rows[0].id, fixture.child);
      }),
    );
    result.concurrentTransactions = 24;
    result.observedPoolBackends = pids.size;
    pass('Interleaved commit/rollback transactions preserve tenant isolation');
    const cleared = await app.query(
      "SELECT NULLIF(current_setting('ruqio.parent_id',true),'') AS parent,NULLIF(current_setting('ruqio.family_id',true),'') AS family",
    );
    assert.deepEqual(cleared.rows[0], { parent: null, family: null });
    assert.equal((await app.query('SELECT * FROM app.child')).rowCount, 0);
    pass('Transaction-local context is cleared on pooled reuse');
    const ownerClient = await owner.connect();
    try {
      await ownerClient.query('BEGIN');
      await ownerClient.query('SET LOCAL ROLE ruqio_migrator');
      assert.equal((await ownerClient.query('SELECT * FROM app.child')).rowCount, 0);
      await ownerClient.query('ROLLBACK');
    } finally {
      ownerClient.release();
    }
    pass('FORCE RLS also constrains non-bypass table owner');
    result.verification = 'pass';
    result.checkCount = checks.length;
  } catch (error) {
    const failure = error as Error & { code?: string; cause?: { code?: string; message?: string } };
    let message = (failure.cause?.message ?? failure.message).slice(0, 250);
    for (const secret of [
      decodeURIComponent(direct.password),
      ...Object.values(config.rolePasswords ?? {}),
      ...Object.values(config.pendingRolePasswords ?? {}),
    ] as string[])
      message = message.replaceAll(secret, '[REDACTED]');
    result.verification = 'failed';
    if (!result.migrations) result.migrations = 'failed';
    result.failure = { phase, code: failure.cause?.code ?? failure.code ?? 'UNKNOWN', message };
    process.exitCode = 1;
  } finally {
    await Promise.all(pools.map((pool) => pool.end()));
    await mkdir('.cache', { recursive: true });
    await writeFile('.cache/neon-verification.json', JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result));
  }
}
void main().catch(() => {
  console.error('Neon verification stopped safely; credentials suppressed');
  process.exitCode = 1;
});
