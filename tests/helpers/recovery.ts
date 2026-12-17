import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import type { Pool } from 'pg';
const tables = [
  'auth.user',
  'auth.account',
  'auth.session',
  'auth.verification',
  'auth.two_factor',
  'auth.rate_limit',
  'auth.admin_principal',
  'auth.admin_session',
  'app.family',
  'app.family_membership',
  'billing.family_access',
  'app.child',
  'app.child_preference',
  'app.wallet',
  'app.mascot_state',
  'ops.idempotency_record',
  'ops.outbox_event',
  'ops.consumer_receipt',
  'ops.realtime_event',
  'audit.admin_audit_event',
] as const;
const quoted = (name: string) =>
  name
    .split('.')
    .map((part) => `"${part}"`)
    .join('.');
/** Synthetic local recovery drill, not a production backup/retention implementation. */
export async function captureSyntheticSnapshot(pool: Pool, key: Buffer) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const snapshot = [];
    for (const table of tables) {
      const result = await client.query(
        `SELECT row_to_json(t)::text AS row FROM ${quoted(table)} t`,
      );
      // Keep raw PostgreSQL JSON numeric lexemes intact (bigint safety).
      snapshot.push({ table, rows: `[${result.rows.map((r) => r.row).join(',')}]` });
    }
    await client.query('COMMIT');
    const nonce = randomBytes(12),
      cipher = createCipheriv('aes-256-gcm', key, nonce);
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify({ version: 1, snapshot }), 'utf8'),
      cipher.final(),
    ]);
    return Buffer.concat([nonce, cipher.getAuthTag(), ciphertext]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
export async function restoreSyntheticSnapshot(pool: Pool, key: Buffer, encrypted: Buffer) {
  const decipher = createDecipheriv('aes-256-gcm', key, encrypted.subarray(0, 12));
  decipher.setAuthTag(encrypted.subarray(12, 28));
  const manifest = JSON.parse(
    Buffer.concat([decipher.update(encrypted.subarray(28)), decipher.final()]).toString('utf8'),
  );
  if (manifest.version !== 1 || manifest.snapshot.length !== tables.length)
    throw new Error('Invalid synthetic snapshot');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (let index = 0; index < tables.length; index++) {
      const table = tables[index],
        snapshot = manifest.snapshot[index];
      if (snapshot.table !== table) throw new Error('Snapshot table mismatch');
      if ((await client.query(`SELECT 1 FROM ${quoted(table)} LIMIT 1`)).rows.length)
        throw new Error('Restore requires an empty isolated database');
      await client.query(
        `INSERT INTO ${quoted(table)} OVERRIDING SYSTEM VALUE SELECT * FROM json_populate_recordset(NULL::${quoted(table)},$1::json)`,
        [snapshot.rows],
      );
    }
    await client.query(
      "SELECT setval(pg_get_serial_sequence('ops.realtime_event','sequence'),greatest(coalesce(max(sequence),1),1),count(*)>0) FROM ops.realtime_event",
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
