DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['scheduling_event_types','scheduling_availability','scheduling_questions','scheduling_bookings']
  LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'avasara_app') THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE %I TO avasara_app', t);
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = t AND policyname = 'avasara_app_all'
      ) THEN
        EXECUTE format(
          'CREATE POLICY avasara_app_all ON %I FOR ALL TO avasara_app USING (true) WITH CHECK (true)',
          t
        );
      END IF;
    END IF;
  END LOOP;
END $$;
