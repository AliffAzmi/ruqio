import { createHash } from 'node:crypto';
import { v7 as uuidv7 } from 'uuid';
import type { Pool, PoolClient } from 'pg';
import { z } from 'zod';
import { familyInput } from '@/modules/families/contracts';
import { childInput } from '@/modules/children/contracts';
export { familyInput, childInput };
import type { ParentActor } from '@/modules/identity/server';
import { FREE_LIMITS } from '@/modules/entitlements';
import { parentTransaction } from '@/db/transaction';

export class Conflict extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}
const keySchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/^[A-Za-z0-9._:-]+$/);
function stable(value: Record<string, unknown>) {
  return JSON.stringify(
    Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))),
  );
}
async function replay(
  client: PoolClient,
  actor: ParentActor,
  operation: string,
  key: string,
  hash: string,
) {
  const result = await client.query(
    'SELECT hash,result,expires_at FROM ops.idempotency_record WHERE parent_id=$1 AND operation=$2 AND key=$3',
    [actor.parentId, operation, key],
  );
  const row = result.rows[0];
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return undefined;
  if (row.hash !== hash) throw new Conflict('IDEMPOTENCY_CONFLICT');
  return row.result as { id: string };
}
async function record(
  client: PoolClient,
  actor: ParentActor,
  familyId: string,
  operation: string,
  key: string,
  hash: string,
  id: string,
) {
  await client.query(
    'DELETE FROM ops.idempotency_record WHERE parent_id=$1 AND operation=$2 AND key=$3 AND expires_at<=now()',
    [actor.parentId, operation, key],
  );
  // The persisted result is an explicit identifier allowlist, never an auth response.
  await client.query(
    "INSERT INTO ops.idempotency_record(family_id,parent_id,operation,key,hash,result,expires_at) VALUES($1,$2,$3,$4,$5,$6,now()+interval '7 days')",
    [familyId, actor.parentId, operation, key, hash, JSON.stringify({ id })],
  );
}
async function currentFamily(client: PoolClient, actor: ParentActor) {
  const result = await client.query(
    'SELECT family_id FROM app.family_membership WHERE parent_id=$1',
    [actor.parentId],
  );
  const id = result.rows[0]?.family_id as string | undefined;
  if (id) await client.query("SELECT set_config('ruqio.family_id',$1,true)", [id]);
  return id;
}
export function createFamily(pool: Pool, actor: ParentActor, raw: unknown, rawKey: string) {
  const input = familyInput.parse(raw),
    key = keySchema.parse(rawKey);
  const hash = createHash('sha256').update(stable(input)).digest('hex');
  return parentTransaction(pool, actor, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended('parent:'||$1,0))", [
      actor.parentId,
    ]);
    const existing = await currentFamily(client, actor);
    const prior = await replay(client, actor, 'family.create', key, hash);
    if (prior) return prior;
    if (existing) throw new Conflict('FAMILY_EXISTS');
    const id = uuidv7();
    await client.query('SELECT app.bootstrap_family($1,$2,$3,$4)', [
      id,
      input.name,
      input.timezone,
      input.locale,
    ]);
    await record(client, actor, id, 'family.create', key, hash, id);
    await client.query(
      "INSERT INTO ops.outbox_event(id,family_id,type,payload) VALUES($1,$2,'family.created',$3)",
      [uuidv7(), id, JSON.stringify({ id })],
    );
    return { id };
  });
}
export function createChild(pool: Pool, actor: ParentActor, raw: unknown, rawKey: string) {
  const input = childInput.parse(raw),
    key = keySchema.parse(rawKey),
    hash = createHash('sha256').update(stable(input)).digest('hex');
  return parentTransaction(pool, actor, async (client) => {
    const familyId = await currentFamily(client, actor);
    if (!familyId) throw new Conflict('FAMILY_REQUIRED');
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended('family:'||$1,0))", [
      familyId,
    ]);
    const prior = await replay(client, actor, 'child.create', key, hash);
    if (prior) return prior;
    const access = await client.query('SELECT plan FROM billing.family_access WHERE family_id=$1', [
      familyId,
    ]);
    if (access.rows[0]?.plan !== 'free') throw new Conflict('ENTITLEMENTS_UNAVAILABLE');
    const count = await client.query(
      "SELECT count(*)::int AS count FROM app.child WHERE family_id=$1 AND status='active'",
      [familyId],
    );
    if (count.rows[0].count >= FREE_LIMITS.activeChildren) throw new Conflict('CHILD_QUOTA');
    const id = uuidv7();
    await client.query(
      'INSERT INTO app.child(family_id,id,nickname,age_band,avatar_id) VALUES($1,$2,$3,$4,$5)',
      [familyId, id, input.nickname, input.ageBand, input.avatarId],
    );
    await client.query(
      'INSERT INTO app.child_preference(family_id,child_id,locale,reading_mode) VALUES($1,$2,$3,$4)',
      [familyId, id, input.locale, input.readingMode],
    );
    await client.query('INSERT INTO app.wallet(family_id,child_id) VALUES($1,$2)', [familyId, id]);
    await client.query('INSERT INTO app.mascot_state(family_id,child_id) VALUES($1,$2)', [
      familyId,
      id,
    ]);
    await record(client, actor, familyId, 'child.create', key, hash, id);
    await client.query(
      "INSERT INTO ops.outbox_event(id,family_id,type,payload) VALUES($1,$2,'child.created',$3)",
      [uuidv7(), familyId, JSON.stringify({ id })],
    );
    return { id };
  });
}
export function readFamily(pool: Pool, actor: ParentActor) {
  return parentTransaction(pool, actor, async (client) => {
    const id = await currentFamily(client, actor);
    if (!id) return null;
    return (
      (
        await client.query('SELECT id,name,timezone,locale,version FROM app.family WHERE id=$1', [
          id,
        ])
      ).rows[0] ?? null
    );
  });
}
export function readChildren(pool: Pool, actor: ParentActor) {
  return parentTransaction(pool, actor, async (client) => {
    const id = await currentFamily(client, actor);
    if (!id) return [];
    return (
      await client.query(
        `SELECT id,nickname,age_band AS "ageBand",avatar_id AS "avatarId",status,version FROM app.child ORDER BY created_at,id`,
      )
    ).rows;
  });
}
export function readChild(pool: Pool, actor: ParentActor, id: string) {
  z.uuid().parse(id);
  return parentTransaction(pool, actor, async (client) => {
    await currentFamily(client, actor);
    return (
      (
        await client.query(
          `SELECT id,nickname,age_band AS "ageBand",avatar_id AS "avatarId",status,version FROM app.child WHERE id=$1`,
          [id],
        )
      ).rows[0] ?? null
    );
  });
}
