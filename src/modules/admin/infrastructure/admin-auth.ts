import { createHash, randomBytes } from 'node:crypto';
import { v7 as uuidv7 } from 'uuid';
import type { Pool } from 'pg';
import { AccessDenied, resolveParent, type Identity } from '@/modules/identity/server';
export type AdminRole = 'super' | 'support' | 'billing' | 'content' | 'operations';
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const cookieToken = (headers: Headers) =>
  headers.get('cookie')?.match(/(?:^|;\s*)ruqio_admin=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1];
export async function issueAdminSession(
  identity: Identity,
  pool: Pool,
  headers: Headers,
  code: string,
) {
  const actor = await resolveParent(identity, headers);
  const client = await pool.connect();
  let denied = false,
    token: string | undefined;
  try {
    await client.query('BEGIN');
    const principal = await client.query(
      'SELECT p.*,u.two_factor_enabled,EXISTS(SELECT 1 FROM auth.two_factor tf WHERE tf.user_id=u.id AND tf.verified=true) AS factor_ready,s.created_at AS session_created FROM auth.admin_principal p JOIN auth."user" u ON u.id=p.parent_id JOIN auth.session s ON s.id=$2 WHERE p.parent_id=$1 AND p.active=1 FOR UPDATE OF p',
      [actor.parentId, actor.sessionId],
    );
    const row = principal.rows[0];
    if (
      !row?.two_factor_enabled ||
      !row.factor_ready ||
      Date.now() - new Date(row.session_created).getTime() > 600000 ||
      (row.locked_until && new Date(row.locked_until) > new Date())
    )
      throw new AccessDenied();
    try {
      if (!/^\d{6}$/.test(code)) throw new Error('Invalid factor');
      await identity.api.verifyTOTP({ headers, body: { code, trustDevice: false } });
    } catch {
      denied = true;
    }
    if (denied) {
      await client.query(
        "UPDATE auth.admin_principal SET failed_attempts=failed_attempts+1,locked_until=CASE WHEN failed_attempts+1>=5 THEN now()+interval '5 minutes' ELSE NULL END WHERE parent_id=$1",
        [actor.parentId],
      );
      await client.query(
        "INSERT INTO audit.admin_audit_event(id,parent_id,action) VALUES($1,$2,'admin.factor_denied')",
        [uuidv7(), actor.parentId],
      );
    } else {
      token = randomBytes(32).toString('base64url');
      await client.query(
        'UPDATE auth.admin_principal SET failed_attempts=0,locked_until=NULL WHERE parent_id=$1',
        [actor.parentId],
      );
      await client.query(
        "INSERT INTO auth.admin_session(id,parent_id,parent_session_id,token_hash,expires_at) VALUES($1,$2,$3,$4,now()+interval '8 hours')",
        [uuidv7(), actor.parentId, actor.sessionId, hash(token)],
      );
      await client.query(
        "INSERT INTO audit.admin_audit_event(id,parent_id,action) VALUES($1,$2,'admin.session_created')",
        [uuidv7(), actor.parentId],
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    if (error instanceof AccessDenied)
      await client.query(
        "INSERT INTO audit.admin_audit_event(id,parent_id,action) VALUES($1,$2,'admin.access_denied')",
        [uuidv7(), actor.parentId],
      );
    throw error;
  } finally {
    client.release();
  }
  if (denied || !token) throw new AccessDenied();
  return token;
}
export async function resolveAdmin(pool: Pool, headers: Headers, required: AdminRole) {
  const token = cookieToken(headers);
  if (!token) throw new AccessDenied(401);
  const result = await pool.query(
    'SELECT a.id,a.parent_id,p.role FROM auth.admin_session a JOIN auth.admin_principal p ON p.parent_id=a.parent_id JOIN auth.session s ON s.id=a.parent_session_id JOIN auth."user" u ON u.id=a.parent_id WHERE a.token_hash=$1 AND a.expires_at>now() AND a.last_seen_at>now()-interval \'15 minutes\' AND p.active=1 AND s.expires_at>now() AND u.email_verified=true AND u.two_factor_enabled=true',
    [hash(token)],
  );
  const row = result.rows[0];
  if (!row) throw new AccessDenied(401);
  if (row.role !== 'super' && row.role !== required) {
    await pool.query(
      "INSERT INTO audit.admin_audit_event(id,parent_id,action) VALUES($1,$2,'admin.role_denied')",
      [uuidv7(), row.parent_id],
    );
    throw new AccessDenied();
  }
  await pool.query('UPDATE auth.admin_session SET last_seen_at=now() WHERE id=$1', [row.id]);
  return Object.freeze({
    kind: 'admin' as const,
    parentId: row.parent_id as string,
    role: row.role as AdminRole,
  });
}
export async function revokeAdmin(pool: Pool, headers: Headers) {
  const token = cookieToken(headers);
  if (!token) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const removed = await client.query(
      'DELETE FROM auth.admin_session WHERE token_hash=$1 RETURNING parent_id',
      [hash(token)],
    );
    if (removed.rows[0])
      await client.query(
        "INSERT INTO audit.admin_audit_event(id,parent_id,action) VALUES($1,$2,'admin.session_revoked')",
        [uuidv7(), removed.rows[0].parent_id],
      );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
