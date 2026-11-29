/**
 * Server-side reader for the product description / price / custom-product
 * overrides. These tables carry admin bookkeeping columns, so they are not
 * readable by anonymous clients: every read happens here on the server and
 * only public columns reach the page.
 */

import {
  applyProductOverrides,
  type ProductOverrideData,
} from "./product-overrides";
import type { CustomProductRow, CustomTier } from "./custom-products";

const EMPTY: ProductOverrideData = { content: [], prices: [], custom: [], categories: [], names: [] };

/**
 * Last successfully read override data. When a read fails (e.g. a transient
 * "JWT issued at future" clock-skew rejection), we serve this instead of the
 * bundled catalog, so the site never silently shows outdated prices or drops
 * admin-created products.
 */
let lastGood: ProductOverrideData | null = null;
let lastRead = 0;
let pendingRead: Promise<ProductOverrideData> | null = null;

/** Short-lived optimization only; cold workers still read the database. */
export async function readProductOverrides(force = false): Promise<ProductOverrideData> {
  if (pendingRead) {
    if (!force) return pendingRead;
    // A mutation refresh must not reuse a read that began before the mutation.
    await pendingRead;
  }
  if (!force && lastGood && Date.now() - lastRead < 30_000) return lastGood;
  const read = readFreshProductOverrides();
  pendingRead = read;
  try {
    return await read;
  } finally {
    if (pendingRead === read) pendingRead = null;
  }
}

/** Parses the stored licence tiers, dropping anything malformed. */
export function parseTiers(value: unknown): CustomTier[] {
  if (!Array.isArray(value)) return [];
  const tiers: CustomTier[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const id = typeof row["id"] === "string" ? row["id"] : "";
    const label = typeof row["label"] === "string" ? row["label"] : "";
    const price = typeof row["price"] === "number" ? row["price"] : 0;
    if (!id || !label || !Number.isInteger(price) || price <= 0) continue;
    tiers.push({
      id,
      label,
      price,
      note: typeof row["note"] === "string" && row["note"] ? row["note"] : null,
    });
  }
  return tiers;
}

/** Reads every override table. Never throws — falls back to the catalog. */
async function readFreshProductOverrides(): Promise<ProductOverrideData> {
  try {
    // These tables carry sync/audit bookkeeping, so they are not exposed to
    // anonymous readers: this server-side read uses the trusted client and
    // projects only the public columns.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const supabase = supabaseAdmin;
    // Transient auth rejections (e.g. "JWT issued at future" from clock skew)
    // clear up within a second or two, so retry before falling back.
    const withRetry = async <T extends { error: unknown }>(run: () => PromiseLike<T>) => {
      let result = await run();
      for (let attempt = 1; attempt <= 3 && result.error; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        result = await run();
      }
      return result;
    };
    const [content, prices, custom, categories, names] = await Promise.all([
      withRetry(() =>
        supabase
          .from("product_content_overrides")
          .select(
            "slug, intro, features, why, summary, meta_title, meta_description, intro_en, features_en, why_en, summary_en, meta_title_en, meta_description_en, source_file_name, updated_at",
          ),
      ),
      withRetry(() => supabaseAdmin.from("product_price_overrides").select("slug, tier_id, price")),
      withRetry(() => supabase.from("custom_products").select("*")),
      withRetry(() => supabase.from("custom_categories").select("*").order("sort_order")),
      withRetry(() => supabase.from("product_name_overrides").select("slug, name_en")),
    ]);
    // A failed query silently falls back to the bundled catalog (stale prices,
    // missing admin products), so make every failure visible in the logs.
    let failed = false;
    for (const [table, result] of [
      ["product_content_overrides", content],
      ["product_price_overrides", prices],
      ["custom_products", custom],
      ["custom_categories", categories],
      ["product_name_overrides", names],
    ] as const) {
      if (result.error) {
        failed = true;
        console.error(
          `[product-overrides] read failed for ${table}: ${result.error.message}`,
        );
      }
    }
    // On any failed table read, serve the last fully successful result
    // instead of partially empty data that would fall back to bundled prices.
    if (failed) {
      if (lastGood) {
        console.warn("[product-overrides] serving last good override data after read failure");
        return lastGood;
      }
      console.error("[product-overrides] no cached override data yet, falling back to bundled catalog");
      return EMPTY;
    }
    const data: ProductOverrideData = {
      content: (content.data ?? []).map((row) => ({
        slug: row.slug,
        intro: row.intro ?? [],
        features: row.features ?? [],
        why: row.why,
        summary: row.summary,
        metaTitle: row.meta_title,
        metaDescription: row.meta_description,
        introEn: row.intro_en ?? [],
        featuresEn: row.features_en ?? [],
        whyEn: row.why_en,
        summaryEn: row.summary_en,
        metaTitleEn: row.meta_title_en,
        metaDescriptionEn: row.meta_description_en,
        sourceFileName: row.source_file_name,
        updatedAt: row.updated_at,
      })),
      prices: (prices.data ?? []).map((row) => ({
        slug: row.slug,
        tierId: row.tier_id,
        price: row.price,
      })),
      custom: (custom.data ?? []).map(
        (row): CustomProductRow => ({
          slug: row.slug,
          name: row.name,
          nameEn: row.name_en ?? null,
          tagline: row.tagline,
          status: row.status === "coming_soon" ? "coming_soon" : "available",
          categoryKey: row.category_key,
          position: row.position,
          imagePath: row.image_path,
          intro: row.intro ?? [],
          features: row.features ?? [],
          why: row.why,
          summary: row.summary,
          metaTitle: row.meta_title,
          metaDescription: row.meta_description,
          introEn: row.intro_en ?? [],
          featuresEn: row.features_en ?? [],
          whyEn: row.why_en,
          summaryEn: row.summary_en,
          metaTitleEn: row.meta_title_en,
          metaDescriptionEn: row.meta_description_en,
          tiers: parseTiers(row.tiers),
          downloadFileName: row.download_file_name,
          downloadStoragePath: row.download_storage_path,
          stripeError: row.stripe_error,
          updatedAt: row.updated_at,
        }),
      ),
      categories: (categories.data ?? []).map((row) => ({
        key: row.key,
        title: row.title,
        titleEn: row.title_en,
        sortOrder: row.sort_order,
      })),
      names: (names.data ?? []).map((row) => ({
        slug: row.slug,
        nameEn: row.name_en,
      })),
    };
    lastGood = data;
    lastRead = Date.now();
    return data;
  } catch (error) {
    console.error("[product-overrides] read failed, falling back to catalog", error);
    if (lastGood) return lastGood;
    return EMPTY;
  }
}


/**
 * Makes sure the catalog in this worker instance carries the current
 * overrides. Used by server-side flows (order creation, e-mails, Stripe)
 * that do not go through the root route loader. Cached for 30 seconds.
 */
export async function ensureProductOverrides(force = false): Promise<void> {
  applyProductOverrides(await readProductOverrides(force));
}

/**
 * Slugs of the admin-created products, for the sitemap. Paginated and ordered
 * by slug so every row is listed; throws on a query error so the sitemap never
 * serves a silently partial list.
 */
export async function listCustomProductSlugs(): Promise<string[]> {
  const { supabaseAdmin: supabase } = await import("@/integrations/supabase/client.server");
  const pageSize = 1000;
  const slugs: string[] = [];
  for (let offset = 0; ; ) {
    const { data, error } = await supabase
      .from("custom_products")
      .select("slug")
      .order("slug")
      .range(offset, offset + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    for (const row of data) slugs.push(row.slug);
    offset += data.length;
  }
  return slugs;
}
