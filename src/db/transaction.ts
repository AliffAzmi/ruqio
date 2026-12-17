import type { Pool, PoolClient } from 'pg';
import { assertParent, type ParentActor } from '@/modules/identity/server';

export async function parentTransaction<T>(
  pool: Pool,
  actor: ParentActor,
  operation: (client: PoolClient) => Promise<T>,
): Promise<T> {
  assertParent(actor);
  const client = await pool.connect();
  let broken = false;
  try {
    const role = await client.query(
      "SELECT current_user='ruqio_app' AND NOT r.rolsuper AND NOT r.rolbypassrls AND NOT EXISTS(SELECT 1 FROM pg_tables t WHERE t.schemaname IN ('app','billing','ops','auth') AND t.tableowner=current_user) AS safe FROM pg_roles r WHERE r.rolname=current_user",
    );
    if (!role.rows[0]?.safe) throw new Error('Unsafe application database role');
    await client.query('BEGIN');
    await client.query(
      "SELECT set_config('ruqio.parent_id',$1,true),set_config('ruqio.family_id','',true)",
      [actor.parentId],
    );
    const result = await operation(client);
    const commit = await client.query('COMMIT');
    if (commit.command !== 'COMMIT') throw new Error('Transaction aborted');
    return result;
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
