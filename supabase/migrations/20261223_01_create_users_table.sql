-- Migration: create users table
CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; -- ensure uuid generation is available

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Grant appropriate privileges (Supabase default)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users TO anon, service_role;
