-- Log provider failures without storing image contents or API credentials.
CREATE TABLE IF NOT EXISTS public.tryon_failures (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  person_photo_id uuid REFERENCES public.person_photos(id) ON DELETE SET NULL,
  garment_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  error_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tryon_failures TO anon, service_role;
