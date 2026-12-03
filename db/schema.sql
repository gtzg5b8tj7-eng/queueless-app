CREATE TABLE IF NOT EXISTS locations (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wait_reports (
  id BIGSERIAL PRIMARY KEY,
  location_id BIGINT NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  wait_minutes INTEGER NOT NULL CHECK (wait_minutes BETWEEN 0 AND 240),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS wait_reports_location_created_idx
  ON wait_reports (location_id, created_at DESC);

-- Demo locations; safe to run more than once.
INSERT INTO locations (name, category, address)
SELECT v.name, v.category, v.address
FROM (VALUES
  ('PWC Cafe', 'Cafe', 'Stevenson High School'),
  ('West Jazzmans', 'Cafe', 'Stevenson High School - West'),
  ('East Jazzmans', 'Cafe', 'Stevenson High School - East'),
  ('Wood Commons', 'Commons', 'Stevenson High School'),
  ('West Cafeteria', 'Cafeteria', 'Stevenson High School - West'),
  ('East Cafeteria', 'Cafeteria', 'Stevenson High School - East')
) AS v(name, category, address)
WHERE NOT EXISTS (
  SELECT 1 FROM locations l WHERE l.name = v.name
);
