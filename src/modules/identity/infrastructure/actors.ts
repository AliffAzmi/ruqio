import type { Identity } from './create-auth';

const verifiedActors = new WeakSet<object>();
export type ParentActor = Readonly<{ kind: 'parent'; parentId: string; sessionId: string }>;
export class AccessDenied extends Error {
  constructor(public readonly status: 401 | 403 = 403) {
    super('Access denied');
  }
}
export async function resolveParent(identity: Identity, headers: Headers): Promise<ParentActor> {
  const session = await identity.api.getSession({ headers, query: { disableCookieCache: true } });
  if (!session) throw new AccessDenied(401);
  if (
    !session.user.emailVerified ||
    Date.now() - new Date(session.session.createdAt).getTime() >= 90 * 86400_000
  )
    throw new AccessDenied();
  const actor = Object.freeze({
    kind: 'parent' as const,
    parentId: session.user.id,
    sessionId: session.session.id,
  });
  verifiedActors.add(actor);
  return actor;
}
export function assertParent(actor: ParentActor) {
  if (!verifiedActors.has(actor)) throw new AccessDenied();
}
