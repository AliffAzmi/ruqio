import 'server-only';
export {
  issueAdminSession,
  resolveAdmin,
  revokeAdmin,
  type AdminRole,
} from './infrastructure/admin-auth';
