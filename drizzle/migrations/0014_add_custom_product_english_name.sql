ALTER TABLE public.custom_products ADD COLUMN IF NOT EXISTS name_en text;

GRANT SELECT ON public.custom_products TO anon, authenticated;
GRANT ALL ON public.custom_products TO service_role;