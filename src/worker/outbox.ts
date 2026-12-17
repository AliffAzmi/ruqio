import type { Pool } from 'pg';

/** Atomic database-only projection. External delivery must use a separate adapter. */
export async function projectOutbox(pool: Pool) {
  const client = await pool.connect();
  try {
    const role = await client.query(
      "SELECT current_user='ruqio_worker' AND NOT rolsuper AND NOT rolbypassrls AS safe FROM pg_roles WHERE rolname=current_user",
    );
    if (!role.rows[0]?.safe) throw new Error('Unsafe worker database role');
    await client.query('BEGIN');
    const events = await client.query(
      "SELECT e.id,e.family_id,e.type FROM ops.outbox_event e WHERE NOT EXISTS(SELECT 1 FROM ops.consumer_receipt r WHERE r.consumer='realtime-v1' AND r.event_id=e.id) ORDER BY e.created_at,e.id LIMIT 25",
    );
    let projected = 0;
    for (const event of events.rows) {
      const lock = await client.query(
        "SELECT pg_try_advisory_xact_lock(hashtextextended('outbox:'||$1,0)) AS locked",
        [event.id],
      );
      if (!lock.rows[0].locked) continue;
      const projection = await client.query(
        "INSERT INTO ops.realtime_event(event_id,family_id,type,payload) VALUES($1,$2,'resource.changed',$3) ON CONFLICT(event_id) DO NOTHING RETURNING event_id",
        [
          event.id,
          event.family_id,
          JSON.stringify({ resource: event.type === 'child.created' ? 'children' : 'family' }),
        ],
      );
      projected += projection.rows.length;
      await client.query(
        "INSERT INTO ops.consumer_receipt(consumer,event_id) VALUES('realtime-v1',$1) ON CONFLICT DO NOTHING",
        [event.id],
      );
    }
    await client.query('COMMIT');
    return projected;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
