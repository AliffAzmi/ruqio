import { sql } from 'drizzle-orm';
import {
  pgSchema,
  uuid,
  text,
  integer,
  bigint,
  timestamp,
  jsonb,
  primaryKey,
  unique,
  check,
  foreignKey,
} from 'drizzle-orm/pg-core';

export const app = pgSchema('app');
export const billing = pgSchema('billing');
export const ops = pgSchema('ops');
export const audit = pgSchema('audit');
const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

export const family = app.table(
  'family',
  {
    id: uuid('id').primaryKey(),
    name: text('name').notNull(),
    ownerParentId: text('owner_parent_id').notNull(),
    ownerRole: text('owner_role').notNull().default('owner'),
    timezone: text('timezone').notNull(),
    locale: text('locale').notNull(),
    version: integer('version').notNull().default(1),
    createdAt: createdAt(),
  },
  (t) => [check('family_owner_role', sql`${t.ownerRole} = 'owner'`)],
);

export const membership = app.table(
  'family_membership',
  {
    familyId: uuid('family_id')
      .notNull()
      .references(() => family.id),
    parentId: text('parent_id').notNull(),
    role: text('role').notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.familyId, t.parentId] }),
    unique('membership_one_family').on(t.parentId),
    unique('membership_owner_reference').on(t.familyId, t.parentId, t.role),
    check('membership_role', sql`${t.role} IN ('owner', 'co_parent')`),
  ],
);

export const child = app.table(
  'child',
  {
    familyId: uuid('family_id')
      .notNull()
      .references(() => family.id),
    id: uuid('id').notNull(),
    nickname: text('nickname').notNull(),
    ageBand: text('age_band').notNull(),
    avatarId: text('avatar_id').notNull(),
    status: text('status').notNull().default('active'),
    version: integer('version').notNull().default(1),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.familyId, t.id] }),
    check('child_age_band', sql`${t.ageBand} IN ('4-5','6-9','10-12')`),
    check('child_status', sql`${t.status} IN ('active','archived','restricted')`),
    check('child_nickname_length', sql`length(${t.nickname}) BETWEEN 1 AND 80`),
  ],
);

const childColumns = () => ({
  familyId: uuid('family_id').notNull(),
  childId: uuid('child_id').notNull(),
});
export const childPreference = app.table(
  'child_preference',
  {
    ...childColumns(),
    locale: text('locale').notNull(),
    readingMode: text('reading_mode').notNull(),
    sound: text('sound').notNull().default('off'),
    motion: text('motion').notNull().default('system'),
  },
  (t) => [
    primaryKey({ columns: [t.familyId, t.childId] }),
    foreignKey({ columns: [t.familyId, t.childId], foreignColumns: [child.familyId, child.id] }),
    check('child_reading_mode', sql`${t.readingMode} IN ('icons','simple','full')`),
  ],
);
export const wallet = app.table(
  'wallet',
  {
    ...childColumns(),
    balance: bigint('balance', { mode: 'bigint' })
      .notNull()
      .default(sql`0`),
    reserved: bigint('reserved', { mode: 'bigint' })
      .notNull()
      .default(sql`0`),
    version: integer('version').notNull().default(1),
  },
  (t) => [
    primaryKey({ columns: [t.familyId, t.childId] }),
    foreignKey({ columns: [t.familyId, t.childId], foreignColumns: [child.familyId, child.id] }),
    check('wallet_nonnegative', sql`${t.balance} >= ${t.reserved} AND ${t.reserved} >= 0`),
  ],
);
export const mascot = app.table(
  'mascot_state',
  {
    ...childColumns(),
    lifetimeCount: bigint('lifetime_count', { mode: 'bigint' })
      .notNull()
      .default(sql`0`),
    stage: integer('stage').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.familyId, t.childId] }),
    foreignKey({ columns: [t.familyId, t.childId], foreignColumns: [child.familyId, child.id] }),
    check('mascot_nonnegative', sql`${t.lifetimeCount} >= 0 AND ${t.stage} BETWEEN 0 AND 7`),
  ],
);
export const familyAccess = billing.table(
  'family_access',
  {
    familyId: uuid('family_id')
      .primaryKey()
      .references(() => family.id),
    policyVersion: integer('policy_version').notNull().default(1),
    plan: text('plan').notNull().default('free'),
    revision: integer('revision').notNull().default(1),
  },
  (t) => [check('foundation_free_only', sql`${t.plan} = 'free'`)],
);
export const idempotency = ops.table(
  'idempotency_record',
  {
    familyId: uuid('family_id')
      .notNull()
      .references(() => family.id),
    parentId: text('parent_id').notNull(),
    operation: text('operation').notNull(),
    key: text('key').notNull(),
    hash: text('hash').notNull(),
    result: jsonb('result').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.familyId, t.parentId, t.operation, t.key] })],
);
export const outbox = ops.table('outbox_event', {
  id: uuid('id').primaryKey(),
  familyId: uuid('family_id')
    .notNull()
    .references(() => family.id),
  type: text('type').notNull(),
  version: integer('version').notNull().default(1),
  payload: jsonb('payload').notNull(),
  createdAt: createdAt(),
});
export const consumerReceipt = ops.table(
  'consumer_receipt',
  {
    consumer: text('consumer').notNull(),
    eventId: uuid('event_id')
      .notNull()
      .references(() => outbox.id),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.consumer, t.eventId] })],
);

export const realtimeEvent = ops.table(
  'realtime_event',
  {
    sequence: bigint('sequence', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
    eventId: uuid('event_id')
      .notNull()
      .references(() => outbox.id),
    familyId: uuid('family_id')
      .notNull()
      .references(() => family.id),
    type: text('type').notNull(),
    payload: jsonb('payload').notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique('realtime_once_per_outbox').on(t.eventId)],
);

// S06 admin credentials are separate from parent sessions; provisioned offline only.
export const adminNamespace = pgSchema('auth');
export const adminPrincipal = adminNamespace.table(
  'admin_principal',
  {
    parentId: text('parent_id').primaryKey(),
    role: text('role').notNull(),
    active: integer('active').notNull().default(1),
    failedAttempts: integer('failed_attempts').notNull().default(0),
    lockedUntil: timestamp('locked_until', { withTimezone: true }),
  },
  (t) => [
    check('admin_role', sql`${t.role} IN ('super','support','billing','content','operations')`),
    check('admin_active', sql`${t.active} IN (0,1)`),
  ],
);
export const adminSession = adminNamespace.table(
  'admin_session',
  {
    id: uuid('id').primaryKey(),
    parentId: text('parent_id')
      .notNull()
      .references(() => adminPrincipal.parentId),
    parentSessionId: text('parent_session_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    createdAt: createdAt(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      'admin_session_max',
      sql`${t.expiresAt} > ${t.createdAt} AND ${t.expiresAt} <= ${t.createdAt} + interval '8 hours'`,
    ),
  ],
);
export const adminAudit = audit.table('admin_audit_event', {
  id: uuid('id').primaryKey(),
  parentId: text('parent_id').notNull(),
  action: text('action').notNull(),
  createdAt: createdAt(),
});
