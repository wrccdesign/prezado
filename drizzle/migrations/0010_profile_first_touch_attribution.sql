ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ga4_session_id text,
  ADD COLUMN IF NOT EXISTS first_utm_source text,
  ADD COLUMN IF NOT EXISTS first_utm_medium text,
  ADD COLUMN IF NOT EXISTS first_utm_campaign text,
  ADD COLUMN IF NOT EXISTS first_ref text,
  ADD COLUMN IF NOT EXISTS first_referrer_host text,
  ADD COLUMN IF NOT EXISTS first_landing_path text,
  ADD COLUMN IF NOT EXISTS first_touch_at timestamptz;