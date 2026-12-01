import { QueryClient } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({
  reads: vi.fn(),
  publicRead: vi.fn(),
  name: "XLNT Financial Statements",
  error: false,
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      mock.reads(table);
      const result = {
        data: table === "product_name_overrides" ? [{ slug: "beszamolo", name_en: mock.name }] : [],
        error: mock.error ? { message: "temporary failure" } : null,
      };
      return { select: () => Object.assign(Promise.resolve(result), { order: () => Promise.resolve(result) }) };
    },
  },
}));
vi.mock("./product-overrides.functions", () => ({ getProductOverrides: mock.publicRead }));

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-29T22:47:00Z"));
  mock.reads.mockClear();
  mock.publicRead.mockReset();
  mock.name = "XLNT Financial Statements";
  mock.error = false;
});
afterEach(() => vi.useRealTimers());

describe("catalog read reuse", () => {
  it("reuses a finished snapshot for 5 seconds", async () => {
    const { readProductOverrides } = await import("./product-overrides.server");
    const first = await readProductOverrides();
    expect(mock.reads).toHaveBeenCalledTimes(5);
    vi.advanceTimersByTime(4_999);
    expect(await readProductOverrides()).toBe(first);
    vi.advanceTimersByTime(1);
    await readProductOverrides();
    expect(mock.reads).toHaveBeenCalledTimes(10);
  });

  it("refetches the browser snapshot when a slug is missing or after admin invalidation", async () => {
    const { productOverridesQueryOptions: options, refreshOverridesForMissingSlug, invalidateProductOverrides } =
      await import("./product-overrides-query");
    const client = new QueryClient();
    const snapshot = { content: [], prices: [], custom: [], categories: [], names: [] };
    client.setQueryData(options.queryKey, snapshot);
    mock.publicRead.mockResolvedValue(snapshot);
    expect(await refreshOverridesForMissingSlug(client, "beszamolo")).toBe(false);
    expect(await refreshOverridesForMissingSlug(client, "uj-termek-nincs")).toBe(true);
    expect(mock.publicRead).toHaveBeenCalledTimes(1);
    await invalidateProductOverrides(client);
    await client.fetchQuery(options);
    expect(mock.publicRead).toHaveBeenCalledTimes(2);
    client.clear();
  });

  it("forced admin refresh bypasses the server TTL and applies updated names", async () => {
    const { ensureProductOverrides, readProductOverrides } = await import("./product-overrides.server");
    await ensureProductOverrides();
    mock.name = "XLNT Annual Accounts Builder";
    await ensureProductOverrides(true);
    expect(mock.reads).toHaveBeenCalledTimes(10);
    expect((await readProductOverrides()).names[0]?.nameEn).toBe("XLNT Annual Accounts Builder");
    const { englishProductName } = await import("./product-overrides");
    expect(englishProductName("beszamolo")).toBe("XLNT Annual Accounts Builder");
  });

  it("failed refresh preserves the last good snapshot without marking it fresh", async () => {
    const { readProductOverrides } = await import("./product-overrides.server");
    const first = await readProductOverrides();
    vi.advanceTimersByTime(5_000);
    mock.error = true;
    const failed = readProductOverrides();
    await vi.runAllTimersAsync();
    expect(await failed).toBe(first);
    mock.error = false;
    mock.name = "XLNT Updated Accounts";
    expect((await readProductOverrides()).names[0]?.nameEn).toBe("XLNT Updated Accounts");
    expect(mock.reads).toHaveBeenCalledTimes(30);
  });

  it("reuses the SSR browser snapshot for navigation, then refreshes after 60 seconds", async () => {
    const { productOverridesQueryOptions: options } = await import("./product-overrides-query");
    const client = new QueryClient();
    const snapshot = { content: [], prices: [], custom: [], categories: [], names: [] };
    client.setQueryData(options.queryKey, snapshot);
    expect(await client.fetchQuery(options)).toBe(snapshot);
    expect(mock.publicRead).not.toHaveBeenCalled();
    vi.advanceTimersByTime(59_999);
    await client.fetchQuery(options);
    expect(mock.publicRead).not.toHaveBeenCalled();
    mock.publicRead.mockResolvedValue(snapshot);
    vi.advanceTimersByTime(1);
    await Promise.all([client.fetchQuery(options), client.fetchQuery(options)]);
    expect(mock.publicRead).toHaveBeenCalledTimes(1);
    client.clear();
  });
});