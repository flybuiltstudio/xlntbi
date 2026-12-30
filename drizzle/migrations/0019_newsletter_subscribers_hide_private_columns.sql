REVOKE SELECT ON public.newsletter_subscribers FROM authenticated;
REVOKE ALL ON public.newsletter_subscribers FROM anon;
GRANT SELECT (id, last_name, first_name, email, phone, company, status, confirmed_at, unsubscribed_at, source, provider_synced_at, provider_name, provider_error, created_at, updated_at)
  ON public.newsletter_subscribers TO authenticated;