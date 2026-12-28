-- Migration: create tryon_cache table
CREATE TABLE IF NOT EXISTS public.tryon_cache (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  person_photo_id uuid NOT NULL REFERENCES public.person_photos(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  output_path text NOT NULL,
  latency_ms integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (person_photo_id, product_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tryon_cache TO anon, service_role;