import {
  issueAdminSession,
  resolveAdmin,
  revokeAdmin,
} from '../src/modules/admin/infrastructure/admin-auth';
import { testTotp } from './helpers/totp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { captureSyntheticSnapshot, restoreSyntheticSnapshot } from './helpers/recovery';
import { startTestDatabase } from './helpers/database';
import {
  createIdentity,
  type Mail,
  type Identity,
} from '../src/modules/identity/infrastructure/create-auth';
import { resolveParent, type ParentActor } from '../src/modules/identity/infrastructure/actors';
import {
  createFamily,
  createChild,
  readChildren,
  readFamily,
  readChild,
} from '../src/server/workflows/foundation';
import { projectOutbox } from '../src/worker/outbox';
import { readInvalidations } from '../src/server/workflows/realtime';
import { parentTransaction } from '../src/db/transaction';

let db: Awaited<ReturnType<typeof startTestDatabase>>;
let identity: Identity;
const identitySecret = randomBytes(32).toString('hex');
const mail: Mail[] = [];
const actors: ParentActor[] = [];
const sessions: Headers[] = [];
const family = { name: 'Synthetic family', timezone: 'Asia/Kuala_Lumpur', locale: 'en-MY' };
const child = {
  nickname: 'Synthetic child',
  ageBand: '6-9',
  avatarId: 'starter-sprout',
  locale: 'en-MY',
  readingMode: 'simple',
};
async function register(index: number) {
  const email = `parent${index}@example.test`,
    password = 'Synthetic-test-password-904';
  await identity.api.signUpEmail({ body: { email, password, name: 'Synthetic parent' } });
  const message = mail.find((item) => item.to === email)!;
  await identity.api.verifyEmail({
    query: { token: new URL(message.url).searchParams.get('token')! },
  });
  const response = await identity.api.signInEmail({ body: { email, password }, asResponse: true });
  const headers = new Headers({
    cookie: response.headers
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; '),
  });
  sessions.push(headers);
  return resolveParent(identity, headers);
}

beforeAll(async () => {
  db = await startTestDatabase();
  identity = createIdentity({
    pool: db.auth,
    baseURL: 'http://127.0.0.1:3108',
    secret: identitySecret,
    sendMail: async (value) => {
      mail.push(value);
    },
  });
  for (let index = 0; index < 4; index++) actors.push(await register(index));
});
afterAll(async () => {
  await db?.close();
});

describe('foundation: real PostgreSQL and authenticated parent sessions', () => {
  it('replays reviewed migrations and uses restricted runtime roles', async () => {
    const version = await db.admin.query('SHOW server_version');
    expect(version.rows[0].server_version).toMatch(/^17\./);
    const roles = await db.admin.query(
      "SELECT rolname,rolsuper,rolbypassrls FROM pg_roles WHERE rolname LIKE 'ruqio_%' AND rolname<>'ruqio_test_root'",
    );
    expect(roles.rows.length).toBe(7);
    expect(roles.rows.every((row) => !row.rolsuper && !row.rolbypassrls)).toBe(true);
    await expect(db.app.query('SELECT * FROM auth."user"')).rejects.toThrow(/permission denied/);
    await expect(db.auth.query('SELECT * FROM app.child')).rejects.toThrow(/permission denied/);
    await expect(db.adminRole.query('SELECT * FROM app.child')).rejects.toThrow(
      /permission denied/,
    );
  });
  it('denies unverified identities and forged child/device/admin contexts', async () => {
    await identity.api.signUpEmail({
      body: {
        email: 'unverified@example.test',
        password: 'Synthetic-test-password-904',
        name: 'Unverified',
      },
    });
    await expect(
      identity.api.signInEmail({
        body: { email: 'unverified@example.test', password: 'Synthetic-test-password-904' },
      }),
    ).rejects.toThrow();
    await expect(resolveParent(identity, new Headers())).rejects.toThrow('Access denied');
    for (const kind of ['parent', 'child', 'device', 'admin']) {
      await expect(
        parentTransaction(
          db.app,
          { kind, parentId: actors[0].parentId, sessionId: 'forged' } as ParentActor,
          async () => true,
        ),
      ).rejects.toThrow('Access denied');
    }
  });
  it('creates one family and owner under concurrent idempotent retries', async () => {
    const results = await Promise.all([
      createFamily(db.app, actors[0], family, 'family-key-000'),
      createFamily(db.app, actors[0], family, 'family-key-000'),
    ]);
    expect(results[0]).toEqual(results[1]);
    expect((await db.admin.query('SELECT * FROM app.family')).rowCount).toBe(1);
    expect((await db.admin.query('SELECT * FROM app.family_membership')).rowCount).toBe(1);
    expect((await db.admin.query('SELECT * FROM billing.family_access')).rows[0].plan).toBe('free');
    await expect(
      createFamily(db.app, actors[0], { ...family, name: 'changed' }, 'family-key-000'),
    ).rejects.toThrow('IDEMPOTENCY_CONFLICT');
    await expect(createFamily(db.app, actors[0], family, 'different-key-000')).rejects.toThrow(
      'FAMILY_EXISTS',
    );
  });
  it('enforces Free quota during concurrent child creation and initializes dependents', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 4 }, (_, i) =>
        createChild(db.app, actors[0], { ...child, nickname: `Fixture ${i}` }, `child-key-${i}`),
      ),
    );
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(3);
    expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);
    const profiles = await readChildren(db.app, actors[0]);
    expect(profiles).toHaveLength(3);
    for (const table of ['child_preference', 'wallet', 'mascot_state'])
      expect((await db.admin.query(`SELECT * FROM app.${table}`)).rowCount).toBe(3);
    expect(
      (await db.admin.query('SELECT balance,reserved FROM app.wallet')).rows.every(
        (r) => r.balance === '0' && r.reserved === '0',
      ),
    ).toBe(true);
    const record = (
      await db.admin.query(
        "SELECT result FROM ops.idempotency_record WHERE operation='child.create' LIMIT 1",
      )
    ).rows[0].result;
    expect(Object.keys(record)).toEqual(['id']);
  });
  it('denies tenant reads/writes with missing and mismatched actor/family context', async () => {
    await createFamily(db.app, actors[1], family, 'family-key-111');
    expect(await readChildren(db.app, actors[1])).toEqual([]);
    expect((await db.app.query('SELECT * FROM app.child')).rows).toEqual([]);
    const first = (await readFamily(db.app, actors[0]))!.id;
    await parentTransaction(db.app, actors[1], async (client) => {
      await client.query("SELECT set_config('ruqio.family_id',$1,true)", [first]);
      expect((await client.query('SELECT * FROM app.child')).rows).toEqual([]);
      await expect(
        client.query(
          "INSERT INTO app.child(family_id,id,nickname,age_band,avatar_id) VALUES($1,'00000000-0000-4000-8000-000000000002','forbidden','6-9','starter-sprout')",
          [first],
        ),
      ).rejects.toThrow(/row-level security/);
    }).catch((error) => {
      if (!String(error).includes('aborted')) throw error;
    });
    const connection = await db.app.connect();
    try {
      expect(
        (
          await connection.query(
            "SELECT NULLIF(current_setting('ruqio.parent_id',true),'') AS parent,NULLIF(current_setting('ruqio.family_id',true),'') AS family",
          )
        ).rows[0],
      ).toEqual({ parent: null, family: null });
    } finally {
      connection.release();
    }
  });
  it('rolls back family bootstrap if failure occurs after owner insertion', async () => {
    await db.admin.query(
      "CREATE FUNCTION ops.fail_outbox() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'injected outbox failure'; END $$; CREATE TRIGGER injected_failure BEFORE INSERT ON ops.outbox_event FOR EACH ROW EXECUTE FUNCTION ops.fail_outbox()",
    );
    try {
      await expect(createFamily(db.app, actors[2], family, 'family-key-222')).rejects.toThrow(
        'injected outbox failure',
      );
    } finally {
      await db.admin.query(
        'DROP TRIGGER injected_failure ON ops.outbox_event; DROP FUNCTION ops.fail_outbox()',
      );
    }
    expect(await readFamily(db.app, actors[2])).toBeNull();
    await createFamily(db.app, actors[2], family, 'family-key-222');
  });
  it('rolls back all child initialization and permits a safe retry after fault injection', async () => {
    await db.admin.query(
      "CREATE FUNCTION ops.fail_mascot() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'injected mascot failure'; END $$; CREATE TRIGGER injected_failure BEFORE INSERT ON app.mascot_state FOR EACH ROW EXECUTE FUNCTION ops.fail_mascot()",
    );
    try {
      await expect(createChild(db.app, actors[2], child, 'child-rollback-key')).rejects.toThrow(
        'injected mascot failure',
      );
    } finally {
      await db.admin.query(
        'DROP TRIGGER injected_failure ON app.mascot_state; DROP FUNCTION ops.fail_mascot()',
      );
    }
    expect(await readChildren(db.app, actors[2])).toEqual([]);
    const first = await createChild(db.app, actors[2], child, 'child-rollback-key');
    expect(await createChild(db.app, actors[2], child, 'child-rollback-key')).toEqual(first);
    expect(await readChildren(db.app, actors[2])).toHaveLength(1);
  });
  it('enforces composite child FKs and exactly one family owner at commit', async () => {
    const families = (await db.admin.query('SELECT id FROM app.family ORDER BY id')).rows;
    const profile = (await readChildren(db.app, actors[0]))[0];
    await expect(
      db.admin.query(
        "INSERT INTO app.child_preference(family_id,child_id,locale,reading_mode) VALUES($1,$2,'en-MY','full')",
        [families[1].id, profile.id],
      ),
    ).rejects.toThrow(/foreign key/);
    const connection = await db.admin.connect();
    try {
      await connection.query('BEGIN');
      await connection.query(
        "UPDATE app.family_membership SET role='co_parent' WHERE family_id=$1",
        [families[1].id],
      );
      await expect(connection.query('COMMIT')).rejects.toThrow(/foreign key/);
    } finally {
      await connection.query('ROLLBACK');
      connection.release();
    }
  });
  it('makes revocation effective on the next parent context resolution', async () => {
    await identity.api.signOut({ headers: sessions[1] });
    await expect(resolveParent(identity, sessions[1])).rejects.toThrow('Access denied');
  });
});

describe('durable outbox projection and scoped reconnect', () => {
  it('recovers a committed outbox after worker failure without duplicate projection', async () => {
    await db.admin.query(
      "CREATE FUNCTION ops.fail_receipt() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'injected receipt failure'; END $$; CREATE TRIGGER injected_failure BEFORE INSERT ON ops.consumer_receipt FOR EACH ROW EXECUTE FUNCTION ops.fail_receipt()",
    );
    try {
      await expect(projectOutbox(db.worker)).rejects.toThrow('injected receipt failure');
    } finally {
      await db.admin.query(
        'DROP TRIGGER injected_failure ON ops.consumer_receipt; DROP FUNCTION ops.fail_receipt()',
      );
    }
    expect(
      (await db.admin.query('SELECT count(*)::int AS count FROM ops.realtime_event')).rows[0].count,
    ).toBe(0);
    await Promise.all([projectOutbox(db.worker), projectOutbox(db.worker)]);
    await projectOutbox(db.worker);
    const counts = await db.admin.query(
      'SELECT (SELECT count(*) FROM ops.outbox_event)::int AS events,(SELECT count(*) FROM ops.realtime_event)::int AS projections,(SELECT count(*) FROM ops.consumer_receipt)::int AS receipts',
    );
    expect(counts.rows[0].events).toBe(counts.rows[0].projections);
    expect(counts.rows[0].events).toBe(counts.rows[0].receipts);
  });
  it('filters invalidations by verified membership and falls back for missing replay cursors', async () => {
    const first = await readInvalidations(db.app, actors[0], '0');
    expect(first.events.length).toBe(4); // family plus three children
    expect((await readInvalidations(db.app, actors[0], first.cursor)).events).toEqual([]);
    const other = await readInvalidations(db.app, actors[2], '0');
    expect(other.events).toHaveLength(2);
    expect((await readInvalidations(db.app, actors[2], first.cursor)).syncRequired).toBe(true);
    expect((await db.app.query('SELECT * FROM ops.realtime_event')).rows).toEqual([]);
  });
});

describe('foundation input and session edge cases', () => {
  it('rejects invalid resource input and missing family without partial writes', async () => {
    expect(await readFamily(db.app, actors[3])).toBeNull();
    expect(await readChildren(db.app, actors[3])).toEqual([]);
    await expect(createChild(db.app, actors[3], child, 'without-family')).rejects.toThrow(
      'FAMILY_REQUIRED',
    );
    expect(() =>
      createFamily(db.app, actors[3], { ...family, timezone: 'Not/AZone' }, 'invalid-zone'),
    ).toThrow();
    expect(() => createFamily(db.app, actors[3], family, 'x')).toThrow();
  });
  it('denies wallet edits and enforces FORCE RLS even for the non-bypass table owner', async () => {
    await expect(db.app.query('UPDATE app.wallet SET balance=100')).rejects.toThrow(
      /permission denied/,
    );
    const connection = await db.admin.connect();
    try {
      await connection.query('BEGIN');
      await connection.query('SET LOCAL ROLE ruqio_migrator');
      expect((await connection.query('SELECT * FROM app.child')).rows).toEqual([]);
    } finally {
      await connection.query('ROLLBACK');
      connection.release();
    }
  });
  it('rejects a session if email verification is revoked or its absolute age is exceeded', async () => {
    await db.admin.query('UPDATE auth."user" SET email_verified=false WHERE id=$1', [
      actors[0].parentId,
    ]);
    try {
      await expect(resolveParent(identity, sessions[0])).rejects.toThrow('Access denied');
    } finally {
      await db.admin.query('UPDATE auth."user" SET email_verified=true WHERE id=$1', [
        actors[0].parentId,
      ]);
    }
    const previous = (
      await db.admin.query('SELECT created_at FROM auth.session WHERE id=$1', [actors[0].sessionId])
    ).rows[0].created_at;
    await db.admin.query(
      "UPDATE auth.session SET created_at=now()-interval '91 days' WHERE id=$1",
      [actors[0].sessionId],
    );
    try {
      await expect(resolveParent(identity, sessions[0])).rejects.toThrow('Access denied');
    } finally {
      await db.admin.query('UPDATE auth.session SET created_at=$1 WHERE id=$2', [
        previous,
        actors[0].sessionId,
      ]);
    }
  });
});

describe('replay expiry and failure-safe access', () => {
  it('reads child records without revealing other tenant identifiers', async () => {
    const own = (await readChildren(db.app, actors[0]))[0];
    expect((await readChild(db.app, actors[0], own.id)).nickname).toBe(own.nickname);
    expect(await readChild(db.app, actors[2], own.id)).toBeNull();
    expect((await readInvalidations(db.app, actors[3], '0')).events).toEqual([]);
  });
  it('expires transport idempotency after seven days without retaining credentials', async () => {
    const before = await readChildren(db.app, actors[2]);
    await db.admin.query(
      "UPDATE ops.idempotency_record SET expires_at=now()-interval '1 second' WHERE parent_id=$1 AND operation='child.create'",
      [actors[2].parentId],
    );
    await createChild(db.app, actors[2], child, 'child-rollback-key');
    expect(await readChildren(db.app, actors[2])).toHaveLength(before.length + 1);
  });
  it('fails closed when initial entitlement state is missing', async () => {
    const created = await createFamily(db.app, actors[3], family, 'missing-access-family');
    await db.admin.query('DELETE FROM billing.family_access WHERE family_id=$1', [created.id]);
    await expect(createChild(db.app, actors[3], child, 'missing-access-child')).rejects.toThrow(
      'ENTITLEMENTS_UNAVAILABLE',
    );
    expect(await readChildren(db.app, actors[3])).toEqual([]);
  });
  it('lets another worker skip a locked outbox event and recover after unlock', async () => {
    await projectOutbox(db.worker); // Drain events created by preceding edge cases.
    const event = '00000000-0000-4000-8000-000000000077',
      id = (await readFamily(db.app, actors[0])).id;
    await db.admin.query(
      "INSERT INTO ops.outbox_event(id,family_id,type,payload) VALUES($1,$2,'family.created','{}')",
      [event, id],
    );
    const lock = await db.worker.connect();
    try {
      await lock.query('BEGIN');
      await lock.query("SELECT pg_advisory_xact_lock(hashtextextended('outbox:'||$1,0))", [event]);
      await projectOutbox(db.worker);
      expect(
        (await db.admin.query('SELECT * FROM ops.realtime_event WHERE event_id=$1', [event]))
          .rowCount,
      ).toBe(0);
    } finally {
      await lock.query('ROLLBACK');
      lock.release();
    }
    await projectOutbox(db.worker);
    expect(
      (await db.admin.query('SELECT * FROM ops.realtime_event WHERE event_id=$1', [event]))
        .rowCount,
    ).toBe(1);
  });
});

describe('isolated encrypted foundation recovery drill', () => {
  it('authenticates backup ciphertext and restores schema-bound rows into a fresh cluster', async () => {
    const key = randomBytes(32),
      backup = await captureSyntheticSnapshot(db.admin, key);
    const restored = await startTestDatabase();
    try {
      const altered = Buffer.from(backup);
      altered[altered.length - 1] ^= 1;
      await expect(restoreSyntheticSnapshot(restored.admin, key, altered)).rejects.toThrow();
      await restoreSyntheticSnapshot(restored.admin, key, backup);
      const restoredAuth = createIdentity({
        pool: restored.auth,
        baseURL: 'http://127.0.0.1:3108',
        secret: identitySecret,
        sendMail: async () => {},
      });
      const actor = await resolveParent(restoredAuth, sessions[0]);
      expect(await readChildren(restored.app, actor)).toEqual(
        await readChildren(db.app, actors[0]),
      );
      expect((await restored.app.query('SELECT * FROM app.child')).rows).toEqual([]);
      expect(
        (await restored.admin.query('SELECT count(*)::int AS count FROM app.wallet')).rows,
      ).toEqual((await db.admin.query('SELECT count(*)::int AS count FROM app.wallet')).rows);
      await expect(restoreSyntheticSnapshot(restored.admin, key, backup)).rejects.toThrow(
        'empty isolated database',
      );
    } finally {
      await restored.close();
    }
  });
});

describe('separate admin MFA credential foundation', () => {
  it('requires provisioned role, confirmed factor and separate credential; enforces expiry and revocation', async () => {
    await expect(issueAdminSession(identity, db.auth, sessions[0], '000000')).rejects.toThrow(
      'Access denied',
    );
    await db.admin.query(
      "INSERT INTO auth.admin_principal(parent_id,role) VALUES($1,'operations')",
      [actors[3].parentId],
    );
    await expect(issueAdminSession(identity, db.auth, sessions[3], '000000')).rejects.toThrow(
      'Access denied',
    );
    await expect(resolveAdmin(db.auth, sessions[3], 'operations')).rejects.toThrow('Access denied');
    const enrollment = await identity.api.enableTwoFactor({
      headers: sessions[3],
      body: { password: 'Synthetic-test-password-904' },
    });
    if (enrollment.method !== 'totp') throw new Error('Expected synthetic TOTP enrollment');
    const confirmed = await identity.api.verifyTOTP({
      headers: sessions[3],
      body: { code: testTotp(enrollment.totpURI) },
      asResponse: true,
    });
    const cookies = confirmed.headers.getSetCookie();
    if (cookies.length)
      sessions[3] = new Headers({ cookie: cookies.map((value) => value.split(';')[0]).join('; ') });
    await resolveParent(identity, sessions[3]);
    const valid = testTotp(enrollment.totpURI),
      invalid = valid === '000000' ? '111111' : '000000';
    for (let count = 0; count < 5; count++)
      await expect(issueAdminSession(identity, db.auth, sessions[3], invalid)).rejects.toThrow(
        'Access denied',
      );
    await expect(issueAdminSession(identity, db.auth, sessions[3], valid)).rejects.toThrow(
      'Access denied',
    );
    await db.admin.query(
      "UPDATE auth.admin_principal SET locked_until=now()-interval '1 second' WHERE parent_id=$1",
      [actors[3].parentId],
    );
    const token = await issueAdminSession(
      identity,
      db.auth,
      sessions[3],
      testTotp(enrollment.totpURI),
    );
    const headers = new Headers({ cookie: `ruqio_admin=${token}` });
    expect((await resolveAdmin(db.auth, headers, 'operations')).kind).toBe('admin');
    await expect(resolveAdmin(db.auth, headers, 'billing')).rejects.toThrow('Access denied');
    const stored = (await db.admin.query('SELECT token_hash FROM auth.admin_session')).rows[0]
      .token_hash;
    expect(stored).not.toBe(token);
    await db.admin.query("UPDATE auth.admin_session SET last_seen_at=now()-interval '16 minutes'");
    await expect(resolveAdmin(db.auth, headers, 'operations')).rejects.toThrow('Access denied');
    await db.admin.query('UPDATE auth.admin_session SET last_seen_at=now()');
    await revokeAdmin(db.auth, headers);
    await expect(resolveAdmin(db.auth, headers, 'operations')).rejects.toThrow('Access denied');
    await revokeAdmin(db.auth, new Headers());
    await revokeAdmin(db.auth, headers);
    const next = await issueAdminSession(
      identity,
      db.auth,
      sessions[3],
      testTotp(enrollment.totpURI),
    );
    await identity.api.signOut({ headers: sessions[3] });
    await expect(
      resolveAdmin(db.auth, new Headers({ cookie: `ruqio_admin=${next}` }), 'operations'),
    ).rejects.toThrow('Access denied');
    expect(
      (await db.admin.query('SELECT count(*)::int AS count FROM audit.admin_audit_event')).rows[0]
        .count,
    ).toBeGreaterThanOrEqual(8);
  });
});

describe('misconfigured connection fails closed', () => {
  it('refuses privileged connections for application and worker operations', async () => {
    await expect(
      parentTransaction(db.admin, actors[0], async (client) =>
        client.query('SELECT * FROM app.child'),
      ),
    ).rejects.toThrow('Unsafe application database role');
    await expect(projectOutbox(db.admin)).rejects.toThrow('Unsafe worker database role');
  });
});

describe('disposable PostgreSQL connection lifecycle', () => {
  it('drains leased and idle sockets before stopping the owned cluster', async () => {
    let openAtStop: number | undefined;
    const fixture = await startTestDatabase({
      beforeStop: (open) => {
        openAtStop = open;
      },
    });
    const lease = await fixture.app.connect();
    await lease.query('SELECT 1');
    await fixture.auth.query('SELECT 1');
    const closing = fixture.close();
    expect(openAtStop).toBeUndefined();
    lease.release();
    await closing;
    expect(openAtStop).toBe(0);
  });

  it('fails on unexpected idle disconnects using sanitized diagnostics', async () => {
    const fixture = await startTestDatabase();
    const pid = (await fixture.app.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
    const disconnected = new Promise<void>((resolve) => fixture.app.once('error', () => resolve()));
    await fixture.admin.query('SELECT pg_terminate_backend($1)', [pid]);
    await disconnected;
    await expect(fixture.close()).rejects.toThrow(
      'Disposable PostgreSQL connection failure: 57P01',
    );
  });
});
