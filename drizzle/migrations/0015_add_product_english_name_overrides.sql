CREATE TABLE public.product_name_overrides (
  slug text PRIMARY KEY,
  name_en text NOT NULL,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.product_name_overrides TO service_role;

ALTER TABLE public.product_name_overrides ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.product_name_overrides IS 'Admin-managed English names for bundled products; read and written by trusted server code only.';