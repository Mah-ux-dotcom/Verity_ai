/*
# Create checks table for Verity claim-verification history

1. New Tables
- `checks`
  - `id` (uuid, primary key)
  - `input_text` (text, the raw article/text/URL the user submitted)
  - `input_type` (text, either 'url' or 'text')
  - `claims` (jsonb, array of extracted claims with verdicts, sources, tier, reasoning)
  - `summary` (jsonb, aggregate reliability breakdown)
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `checks`.
- Single-tenant, no auth: allow anon + authenticated full CRUD.
- `USING (true)` is intentional — this is a shared history list with no per-user isolation.
3. Indexes
- Index on `created_at` (descending) for the history list query.
*/

CREATE TABLE IF NOT EXISTS checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  input_text text NOT NULL,
  input_type text NOT NULL DEFAULT 'text',
  claims jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE checks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_checks" ON checks;
CREATE POLICY "anon_select_checks" ON checks FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_checks" ON checks;
CREATE POLICY "anon_insert_checks" ON checks FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_checks" ON checks;
CREATE POLICY "anon_update_checks" ON checks FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_checks" ON checks;
CREATE POLICY "anon_delete_checks" ON checks FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_checks_created_at ON checks (created_at DESC);
