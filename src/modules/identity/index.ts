// Client-safe actor discriminants only. Credentials and resolvers use server.ts.
export type ActorKind = 'parent' | 'child' | 'device' | 'admin';
export { googleSignInBody } from './contracts';
