DO $mig$
DECLARE
  d text;
  old_cond constant text := $q$AND j.command NOT ILIKE '%x-cron-secret%'$q$;
  new_cond constant text := $q$AND j.command NOT ILIKE '%x-cron-secret%'
    AND j.command NOT ILIKE '%x-cron-nonce%'$q$;
BEGIN
  d := pg_get_functiondef('public.security_selfcheck()'::regprocedure);
  IF position('x-cron-nonce' in d) = 0 THEN
    IF position(old_cond in d) = 0 THEN
      RAISE EXCEPTION 'security_selfcheck: cron condition not found';
    END IF;
    EXECUTE replace(d, old_cond, new_cond);
  END IF;
END
$mig$;