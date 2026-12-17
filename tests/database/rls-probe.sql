-- Disposable synthetic spike. NOT an application migration or auth implementation.
\set ON_ERROR_STOP on
BEGIN;
CREATE ROLE ruqio_probe_owner NOLOGIN NOSUPERUSER NOBYPASSRLS;
CREATE ROLE ruqio_probe_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
CREATE SCHEMA ruqio_probe AUTHORIZATION ruqio_probe_owner;
SET ROLE ruqio_probe_owner;
CREATE TABLE ruqio_probe.resource (
  family_id uuid NOT NULL,
  id uuid NOT NULL,
  PRIMARY KEY (family_id, id)
);
CREATE TABLE ruqio_probe.reference (
  family_id uuid NOT NULL,
  id uuid NOT NULL,
  resource_id uuid NOT NULL,
  PRIMARY KEY (family_id, id),
  FOREIGN KEY (family_id, resource_id) REFERENCES ruqio_probe.resource(family_id, id)
);
ALTER TABLE ruqio_probe.resource ENABLE ROW LEVEL SECURITY;
ALTER TABLE ruqio_probe.resource FORCE ROW LEVEL SECURITY;
ALTER TABLE ruqio_probe.reference ENABLE ROW LEVEL SECURITY;
ALTER TABLE ruqio_probe.reference FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant ON ruqio_probe.resource
  USING (family_id = NULLIF(current_setting('ruqio.family_id', true), '')::uuid)
  WITH CHECK (family_id = NULLIF(current_setting('ruqio.family_id', true), '')::uuid);
CREATE POLICY tenant ON ruqio_probe.reference
  USING (family_id = NULLIF(current_setting('ruqio.family_id', true), '')::uuid)
  WITH CHECK (family_id = NULLIF(current_setting('ruqio.family_id', true), '')::uuid);
GRANT USAGE ON SCHEMA ruqio_probe TO ruqio_probe_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ruqio_probe TO ruqio_probe_runtime;
RESET ROLE;
-- Setup fixtures using the disposable cluster administrator only.
INSERT INTO ruqio_probe.resource VALUES
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000011'),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000022');
COMMIT;

BEGIN;
SET LOCAL ROLE ruqio_probe_runtime;
DO $$ BEGIN
  IF (SELECT count(*) FROM ruqio_probe.resource) <> 0 THEN
    RAISE EXCEPTION 'Missing tenant context exposed rows';
  END IF;
END $$;
SELECT set_config('ruqio.family_id','00000000-0000-4000-8000-000000000001', true);
DO $$ DECLARE affected integer; BEGIN
  IF (SELECT count(*) FROM ruqio_probe.resource) <> 1 THEN
    RAISE EXCEPTION 'Tenant read isolation failed';
  END IF;
  UPDATE ruqio_probe.resource SET id = id WHERE family_id = '00000000-0000-4000-8000-000000000002';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'Cross-tenant update succeeded'; END IF;
  DELETE FROM ruqio_probe.resource WHERE family_id = '00000000-0000-4000-8000-000000000002';
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 0 THEN RAISE EXCEPTION 'Cross-tenant delete succeeded'; END IF;
  BEGIN
    INSERT INTO ruqio_probe.resource VALUES ('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000033');
    RAISE EXCEPTION 'Cross-tenant insert succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO ruqio_probe.reference VALUES (
      '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000044','00000000-0000-4000-8000-000000000022');
    RAISE EXCEPTION 'Composite tenant FK accepted foreign resource';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;
COMMIT;

-- Simulate the next transaction on a reused pooled connection.
BEGIN;
SET LOCAL ROLE ruqio_probe_runtime;
DO $$ BEGIN
  IF NULLIF(current_setting('ruqio.family_id',true),'') IS NOT NULL THEN
    RAISE EXCEPTION 'Transaction-local tenant context leaked after commit';
  END IF;
  IF (SELECT count(*) FROM ruqio_probe.resource) <> 0 THEN
    RAISE EXCEPTION 'Reused connection exposed former tenant';
  END IF;
END $$;
SELECT set_config('ruqio.family_id','00000000-0000-4000-8000-000000000002', true);
DO $$ BEGIN
  IF (SELECT count(*) FROM ruqio_probe.resource) <> 1 THEN RAISE EXCEPTION 'Second tenant failed'; END IF;
END $$;
ROLLBACK;
BEGIN;
SET LOCAL ROLE ruqio_probe_runtime;
DO $$ BEGIN
  IF NULLIF(current_setting('ruqio.family_id',true),'') IS NOT NULL THEN
    RAISE EXCEPTION 'Transaction-local context leaked after rollback';
  END IF;
END $$;
ROLLBACK;

BEGIN;
SET LOCAL ROLE ruqio_probe_owner;
DO $$ BEGIN
  IF (SELECT count(*) FROM ruqio_probe.resource) <> 0 THEN
    RAISE EXCEPTION 'FORCE RLS did not constrain table owner';
  END IF;
END $$;
ROLLBACK;

DROP SCHEMA ruqio_probe CASCADE;
DROP ROLE ruqio_probe_runtime;
DROP ROLE ruqio_probe_owner;
\echo 'PASS: local PostgreSQL RLS, tenant writes, composite FK, commit/rollback context reset, FORCE owner'
