import { getProduct } from "./products";
import { PRODUCT_NAME_EN } from "./products-en";
import { withXlntPrefix } from "./product-name";

export type ProductEnglishNameInfo = {
  slug: string;
  productName: string;
  nameEn: string;
  updatedAt: string | null;
};

function isBundledProduct(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(PRODUCT_NAME_EN, slug);
}

/** Lists every bundled product with its current English display name. */
export async function listBundledProductEnglishNames(): Promise<ProductEnglishNameInfo[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("product_name_overrides")
    .select("slug, name_en, updated_at")
    .order("slug");
  if (error) throw new Error("Az angol terméknevek betöltése nem sikerült.");

  const overrides = new Map((data ?? []).map((row) => [row.slug, row]));
  return Object.keys(PRODUCT_NAME_EN).map((slug) => {
    const override = overrides.get(slug);
    return {
      slug,
      productName: getProduct(slug)?.name ?? slug,
      nameEn: override?.name_en ?? PRODUCT_NAME_EN[slug] ?? "",
      updatedAt: override?.updated_at ?? null,
    };
  });
}

/** Saves one bundled product's English name; the Hungarian name stays intact. */
export async function saveBundledProductEnglishName(input: {
  slug: string;
  nameEn: string;
  updatedBy: string;
}): Promise<{ ok: true; nameEn: string } | { ok: false; error: string }> {
  if (!isBundledProduct(input.slug)) {
    return { ok: false, error: "Ez a termék nem a beépített termékek közé tartozik." };
  }
  const trimmed = input.nameEn.trim();
  if (!trimmed) return { ok: false, error: "Az angol név nem lehet üres." };
  if (trimmed.length > 160) {
    return { ok: false, error: "Az angol név legfeljebb 160 karakter lehet." };
  }

  const nameEn = withXlntPrefix(trimmed);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("product_name_overrides").upsert(
    {
      slug: input.slug,
      name_en: nameEn,
      updated_by: input.updatedBy,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" },
  );
  if (error) return { ok: false, error: "Az angol név mentése nem sikerült. Próbáld újra." };

  const { ensureProductOverrides } = await import("./product-overrides.server");
  await ensureProductOverrides(true);
  return { ok: true, nameEn };
}
