-- Migration: create products table
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_url text NOT NULL,
  storage_path text NOT NULL,
  category text NOT NULL,
  color text NOT NULL,
  embedding vector,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO anon, service_role;