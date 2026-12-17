-- Forward equivalent for databases initialized before managed-owner testing.
-- No tenant rows or runtime privileges are changed.
GRANT ruqio_migrator,ruqio_bootstrap TO CURRENT_USER WITH INHERIT TRUE, SET TRUE;
DO $$ BEGIN
  EXECUTE format('GRANT CREATE ON DATABASE %I TO ruqio_migrator',current_database());
END $$;
GRANT USAGE,CREATE ON SCHEMA auth,app,billing,ops,audit TO ruqio_migrator;
