CREATE OR REPLACE FUNCTION public.monthly_stats_source_totals(_year integer, _month integer)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF _year < 2000 OR _year > 9998 OR _month < 1 OR _month > 12 OR _year IS NULL OR _month IS NULL THEN
    RAISE EXCEPTION 'Invalid statistics period';
  END IF;
  RETURN (
    WITH source_rows AS (
      SELECT page_key AS product_slug, ''::text AS product_name, views::bigint AS views, 0::bigint AS orders_count, 0::bigint AS paid_count, 0::bigint AS revenue
      FROM public.page_views WHERE page_type = 'product' AND year = _year AND month = _month
      UNION ALL
      SELECT product_slug, product_name, 0::bigint, 1::bigint,
        CASE WHEN payment_status = 'paid' THEN 1::bigint ELSE 0::bigint END,
        CASE WHEN payment_status = 'paid' THEN total_price::bigint ELSE 0::bigint END
      FROM public.orders
      WHERE created_at >= (make_date(_year, _month, 1)::timestamp AT TIME ZONE 'UTC')
        AND created_at < ((make_date(_year, _month, 1) + interval '1 month')::timestamp AT TIME ZONE 'UTC')
    ), totals AS (
      SELECT product_slug, max(product_name) AS product_name, sum(views) AS views,
        sum(orders_count) AS orders_count, sum(paid_count) AS paid_count, sum(revenue) AS revenue
      FROM source_rows GROUP BY product_slug
    )
    SELECT coalesce(jsonb_agg(to_jsonb(totals) ORDER BY product_slug), '[]'::jsonb) FROM totals
  );
END;
$$;
REVOKE ALL ON FUNCTION public.monthly_stats_source_totals(integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.monthly_stats_source_totals(integer, integer) TO service_role;