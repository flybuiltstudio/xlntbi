REVOKE EXECUTE ON FUNCTION public.security_selfcheck() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.security_selfcheck() TO service_role;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS checkout_session_id text;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS checkout_environment text;
CREATE TABLE public.request_throttles (key text PRIMARY KEY, window_start timestamptz NOT NULL, attempts integer NOT NULL DEFAULT 0);
GRANT ALL ON TABLE public.request_throttles TO service_role;
ALTER TABLE public.request_throttles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.consume_request_attempt(_key text, _window_seconds integer, _maximum integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
 IF _window_seconds < 1 OR _maximum < 1 THEN RETURN false; END IF;
 INSERT INTO public.request_throttles (key, window_start, attempts) VALUES (_key, now(), 1)
 ON CONFLICT (key) DO UPDATE SET
 attempts = CASE WHEN request_throttles.window_start <= now() - make_interval(secs => _window_seconds) THEN 1 ELSE LEAST(request_throttles.attempts + 1, _maximum + 1) END,
 window_start = CASE WHEN request_throttles.window_start <= now() - make_interval(secs => _window_seconds) THEN now() ELSE request_throttles.window_start END
 RETURNING attempts INTO n;
 RETURN n <= _maximum;
END; $$;
REVOKE EXECUTE ON FUNCTION public.consume_request_attempt(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_request_attempt(text, integer, integer) TO service_role;