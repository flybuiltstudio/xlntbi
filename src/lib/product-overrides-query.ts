import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { getProduct } from "./products";
import { applyPublicProductOverrides } from "./product-overrides";
import { getProductOverrides } from "./product-overrides.functions";

export const productOverridesQueryOptions = queryOptions({
  queryKey: ["product-overrides"],
  queryFn: () => getProductOverrides(),
  staleTime: 60_000,
});
/** Re-reads the catalog when a slug is unknown to the cached snapshot (e.g. a just-published product). */
export async function refreshOverridesForMissingSlug(
  queryClient: QueryClient,
  slug: string,
): Promise<boolean> {
  if (getProduct(slug)) return false;
  const fresh = await queryClient.fetchQuery({ ...productOverridesQueryOptions, staleTime: 0 });
  applyPublicProductOverrides(fresh);
  return true;
}

/** Called after admin catalog changes so the next navigation reads fresh data. */
export function invalidateProductOverrides(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: productOverridesQueryOptions.queryKey });
}
