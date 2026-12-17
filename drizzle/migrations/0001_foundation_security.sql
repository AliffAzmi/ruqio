-- Reviewed security constraints. No credentials or BYPASSRLS grants.
DO $$ DECLARE r text; BEGIN
  FOREACH r IN ARRAY ARRAY['ruqio_migrator','ruqio_auth','ruqio_app','ruqio_worker','ruqio_admin','ruqio_backup'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=r) THEN
      EXECUTE format('CREATE ROLE %I LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT',r);
    END IF;
  END LOOP;
  CREATE ROLE ruqio_bootstrap NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
END $$;
-- Unreleased bootstrap compatibility fix: managed owners are not superusers.
-- Only the privileged installer receives membership; runtime grants stay unchanged.
GRANT ruqio_migrator,ruqio_bootstrap TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;
DO $$ BEGIN
  EXECUTE format('GRANT CREATE ON DATABASE %I TO ruqio_migrator',current_database());
END $$;
GRANT USAGE,CREATE ON SCHEMA auth,app,billing,ops TO ruqio_migrator;
GRANT CREATE ON SCHEMA app TO ruqio_bootstrap;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA auth TO ruqio_auth,ruqio_bootstrap;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA auth TO ruqio_auth;
GRANT SELECT(id,email_verified) ON auth."user" TO ruqio_bootstrap;
GRANT USAGE ON SCHEMA app,billing,ops TO ruqio_app,ruqio_bootstrap;
GRANT USAGE ON SCHEMA ops TO ruqio_worker;

ALTER TABLE app.family_membership ADD CONSTRAINT membership_auth_parent FOREIGN KEY(parent_id) REFERENCES auth."user"(id);
CREATE UNIQUE INDEX membership_one_owner ON app.family_membership(family_id) WHERE role='owner';
ALTER TABLE app.family ADD CONSTRAINT family_exact_owner FOREIGN KEY(id,owner_parent_id,owner_role)
  REFERENCES app.family_membership(family_id,parent_id,role) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE app.child_preference ADD CONSTRAINT preference_locale CHECK(locale IN ('en-MY','ms-MY'));
ALTER TABLE app.family ADD CONSTRAINT family_locale CHECK(locale IN ('en-MY','ms-MY'));
ALTER TABLE app.family ADD CONSTRAINT family_name_length CHECK(length(name) BETWEEN 1 AND 80);
ALTER TABLE ops.idempotency_record ADD CONSTRAINT idempotency_scope_member FOREIGN KEY(family_id,parent_id) REFERENCES app.family_membership(family_id,parent_id);

CREATE FUNCTION app.parent_id() RETURNS text LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('ruqio.parent_id',true),'')
$$;
CREATE FUNCTION app.family_id() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('ruqio.family_id',true),'')::uuid
$$;
ALTER TABLE app.family_membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.family_membership FORCE ROW LEVEL SECURITY;
CREATE POLICY membership_self ON app.family_membership FOR SELECT TO ruqio_app USING(parent_id=app.parent_id());
CREATE POLICY membership_bootstrap ON app.family_membership TO ruqio_bootstrap
  USING(parent_id=app.parent_id() AND family_id=app.family_id())
  WITH CHECK(parent_id=app.parent_id() AND family_id=app.family_id() AND role='owner');
CREATE FUNCTION app.can_access_family(target uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT target=app.family_id() AND EXISTS(SELECT 1 FROM app.family_membership m WHERE m.family_id=target AND m.parent_id=app.parent_id())
$$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['family','child','child_preference','wallet','mascot_state'] LOOP
    EXECUTE format('ALTER TABLE app.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('ALTER TABLE app.%I FORCE ROW LEVEL SECURITY',t);
    EXECUTE format('CREATE POLICY tenant ON app.%I TO ruqio_app USING(app.can_access_family(%I)) WITH CHECK(app.can_access_family(%I))',t,CASE WHEN t='family' THEN 'id' ELSE 'family_id' END,CASE WHEN t='family' THEN 'id' ELSE 'family_id' END);
  END LOOP;
END $$;
CREATE POLICY family_bootstrap ON app.family TO ruqio_bootstrap USING(id=app.family_id() AND owner_parent_id=app.parent_id()) WITH CHECK(id=app.family_id() AND owner_parent_id=app.parent_id());
ALTER TABLE billing.family_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing.family_access FORCE ROW LEVEL SECURITY;
CREATE POLICY access_tenant ON billing.family_access TO ruqio_app USING(app.can_access_family(family_id));
CREATE POLICY access_bootstrap ON billing.family_access TO ruqio_bootstrap USING(family_id=app.family_id()) WITH CHECK(family_id=app.family_id() AND plan='free');
ALTER TABLE ops.idempotency_record ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.idempotency_record FORCE ROW LEVEL SECURITY;
CREATE POLICY idempotency_read ON ops.idempotency_record FOR SELECT TO ruqio_app USING(parent_id=app.parent_id());
CREATE POLICY idempotency_insert ON ops.idempotency_record FOR INSERT TO ruqio_app WITH CHECK(parent_id=app.parent_id() AND app.can_access_family(family_id));
CREATE POLICY idempotency_delete ON ops.idempotency_record FOR DELETE TO ruqio_app USING(parent_id=app.parent_id() AND app.can_access_family(family_id) AND expires_at<=now());
ALTER TABLE ops.outbox_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.outbox_event FORCE ROW LEVEL SECURITY;
CREATE POLICY outbox_tenant ON ops.outbox_event TO ruqio_app USING(app.can_access_family(family_id)) WITH CHECK(app.can_access_family(family_id));
CREATE POLICY outbox_worker ON ops.outbox_event FOR SELECT TO ruqio_worker USING(true);
ALTER TABLE ops.consumer_receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.consumer_receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY receipt_worker ON ops.consumer_receipt TO ruqio_worker USING(true) WITH CHECK(true);

GRANT SELECT ON app.family,app.family_membership,app.child,app.child_preference,app.wallet,app.mascot_state,billing.family_access TO ruqio_app;
GRANT INSERT ON app.child,app.child_preference TO ruqio_app;
GRANT INSERT(family_id,child_id) ON app.wallet,app.mascot_state TO ruqio_app;
GRANT SELECT,INSERT,DELETE ON ops.idempotency_record TO ruqio_app;
GRANT SELECT,INSERT ON ops.outbox_event TO ruqio_app;
GRANT SELECT ON ops.outbox_event TO ruqio_worker;
GRANT SELECT,INSERT ON ops.consumer_receipt TO ruqio_worker;
GRANT SELECT,INSERT ON app.family,app.family_membership,billing.family_access TO ruqio_bootstrap;

CREATE FUNCTION app.bootstrap_family(new_id uuid,new_name text,new_timezone text,new_locale text) RETURNS uuid
  LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE parent text:=app.parent_id();
BEGIN
  IF parent IS NULL OR NOT EXISTS(SELECT 1 FROM auth."user" WHERE id=parent AND email_verified=true) THEN
    RAISE EXCEPTION 'Verified parent required' USING ERRCODE='42501';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('parent:'||parent,0));
  PERFORM set_config('ruqio.family_id',new_id::text,true);
  INSERT INTO app.family(id,name,owner_parent_id,timezone,locale) VALUES(new_id,new_name,parent,new_timezone,new_locale);
  INSERT INTO app.family_membership(family_id,parent_id,role) VALUES(new_id,parent,'owner');
  INSERT INTO billing.family_access(family_id) VALUES(new_id);
  RETURN new_id;
END $$;
ALTER FUNCTION app.bootstrap_family(uuid,text,text,text) OWNER TO ruqio_bootstrap;
REVOKE CREATE ON SCHEMA app FROM ruqio_bootstrap;
REVOKE ALL ON FUNCTION app.bootstrap_family(uuid,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.bootstrap_family(uuid,text,text,text) TO ruqio_app;

DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('auth','app','billing','ops') LOOP
    EXECUTE format('ALTER TABLE %I.%I OWNER TO ruqio_migrator',r.schemaname,r.tablename);
  END LOOP;
END $$;
ALTER SCHEMA auth OWNER TO ruqio_migrator;
ALTER SCHEMA app OWNER TO ruqio_migrator;
ALTER SCHEMA billing OWNER TO ruqio_migrator;
ALTER SCHEMA ops OWNER TO ruqio_migrator;
