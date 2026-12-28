-- Migration: create tryon_ratings table
CREATE TABLE IF NOT EXISTS public.tryon_ratings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tryon_cache_id uuid NOT NULL REFERENCES public.tryon_cache(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  fit_rating integer NOT NULL CHECK (fit_rating BETWEEN 1 AND 5),
  color_rating integer NOT NULL CHECK (color_rating BETWEEN 1 AND 5),
  latency_ms integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tryon_ratings TO anon, service_role;