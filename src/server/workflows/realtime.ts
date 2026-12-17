import type { Pool } from 'pg';
import type { ParentActor } from '@/modules/identity/server';
import { parentTransaction } from '@/db/transaction';
export async function readInvalidations(pool: Pool, actor: ParentActor, cursor: string) {
  return parentTransaction(pool, actor, async (client) => {
    const membership = await client.query(
      'SELECT family_id FROM app.family_membership WHERE parent_id=$1',
      [actor.parentId],
    );
    if (!membership.rows[0]) return { events: [], cursor: '0', syncRequired: false };
    await client.query("SELECT set_config('ruqio.family_id',$1,true)", [
      membership.rows[0].family_id,
    ]);
    const rows = await client.query(
      "SELECT sequence::text AS id,type,payload FROM ops.realtime_event WHERE sequence>$1::bigint AND created_at>now()-interval '24 hours' ORDER BY sequence LIMIT 201",
      [cursor],
    );
    const known =
      cursor === '0' ||
      (
        await client.query(
          "SELECT 1 FROM ops.realtime_event WHERE sequence=$1::bigint AND created_at>now()-interval '24 hours'",
          [cursor],
        )
      ).rowCount === 1;
    if (!known || rows.rows.length > 200) {
      const latest = await client.query(
        'SELECT coalesce(max(sequence),0)::text AS id FROM ops.realtime_event',
      );
      return { events: [], cursor: latest.rows[0].id as string, syncRequired: true };
    }
    return {
      events: rows.rows,
      cursor: (rows.rows.at(-1)?.id ?? cursor) as string,
      syncRequired: false,
    };
  });
}
