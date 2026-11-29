import { queryOptions } from "@tanstack/react-query";
import { getProductOverrides } from "./product-overrides.functions";

export const productOverridesQueryOptions = queryOptions({
  queryKey: ["product-overrides"],
  queryFn: () => getProductOverrides(),
  staleTime: 60_000,
});