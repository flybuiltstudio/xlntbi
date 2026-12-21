DO $mig$
DECLARE
  d text;
  old_block text;
  new_block constant text := $nb$new_cmd := format($c$
  select net.http_post(
    url := %L,
    headers := jsonb_build_object('content-type', 'application/json', 'x-cron-secret', %L),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
$c$, regexp_replace(regexp_replace(url_match, '([?&])secret=[^&]*&?', '\1', 'g'), '[?&]$', ''), _cron_token);$nb$;
BEGIN
  d := pg_get_functiondef('public.security_autofix(jsonb, text)'::regprocedure);
  IF position('timeout_milliseconds' in d) = 0 THEN
    old_block := (regexp_match(d, '(new_cmd := replace\(.*?\);)'))[1];
    IF old_block IS NULL OR position('secret=' in old_block) = 0 THEN
      RAISE EXCEPTION 'security_autofix: cron command block not found';
    END IF;
    EXECUTE replace(d, old_block, new_block);
  END IF;
END
$mig$;