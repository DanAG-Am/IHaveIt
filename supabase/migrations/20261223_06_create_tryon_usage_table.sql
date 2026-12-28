-- Migration: create tryon_usage table (singleton for budget tracking)
CREATE TABLE IF NOT EXISTS public.tryon_usage (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Insert the singleton row if it does not exist (run manually after migrations)
INSERT INTO public.tryon_usage (id, count) SELECT uuid_generate_v4(), 0
WHERE NOT EXISTS (SELECT 1 FROM public.tryon_usage);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tryon_usage TO anon, service_role;