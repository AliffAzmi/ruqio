ALTER TABLE ops.realtime_event OWNER TO ruqio_migrator;
ALTER TABLE ops.realtime_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.realtime_event FORCE ROW LEVEL SECURITY;
CREATE POLICY realtime_parent ON ops.realtime_event FOR SELECT TO ruqio_app USING(app.can_access_family(family_id));
CREATE POLICY realtime_worker ON ops.realtime_event TO ruqio_worker USING(true) WITH CHECK(true);
GRANT SELECT ON ops.realtime_event TO ruqio_app;
GRANT SELECT,INSERT ON ops.realtime_event TO ruqio_worker;
GRANT USAGE,SELECT ON SEQUENCE ops.realtime_event_sequence_seq TO ruqio_worker;
