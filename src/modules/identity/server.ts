import 'server-only';
export { createIdentity, type Identity, type Mail } from './infrastructure/create-auth';
export {
  resolveParent,
  assertParent,
  AccessDenied,
  type ParentActor,
} from './infrastructure/actors';
