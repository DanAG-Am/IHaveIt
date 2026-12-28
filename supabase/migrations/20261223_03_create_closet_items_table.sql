-- Migration: create closet_items table
CREATE TABLE IF NOT EXISTS public.closet_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  category text NOT NULL, -- e.g., "top", "bottom", "outerwear", "shoes"
  color text NOT NULL,    -- stored as HEX string (e.g., "#ffcc00")
  embedding vector,        -- Supabase supports pgvector for embeddings (optional)
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.closet_items TO anon, service_role;