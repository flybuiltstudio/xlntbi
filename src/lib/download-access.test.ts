import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  results: [] as Array<{ data: unknown; error: unknown }>,
  sign: vi.fn(),
  update: vi.fn(),
  filters: vi.fn(),
}));
vi.mock("./notify.server", () => ({ sendEmails: vi.fn() }));
vi.mock("./product-overrides.server", () => ({ ensureProductOverrides: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const chain = {
        select: () => chain,
        eq: (...args: unknown[]) => {
          mocks.filters(...args);
          return chain;
        },
        is: (...args: unknown[]) => {
          mocks.filters(...args);
          return chain;
        },
        gt: (...args: unknown[]) => {
          mocks.filters(...args);
          return chain;
        },
        update: (...args: unknown[]) => {
          mocks.update(...args);
          return chain;
        },
        maybeSingle: async () => mocks.results.shift() ?? { data: null, error: null },
      };
      return chain;
    },
    storage: { from: () => ({ createSignedUrl: mocks.sign }) },
  },
}));
import { resolveDownload } from "./download.server";
const token = "a".repeat(64);
const grant = {
  id: "grant",
  storage_path: "file.exe",
  file_name: "file.exe",
  product_slug: "example",
  download_count: 0,
  max_downloads: 1,
  expires_at: "2099-01-01T00:00:00Z",
  closed_at: null,
};
beforeEach(() => {
  vi.clearAllMocks();
  mocks.results.length = 0;
  mocks.sign.mockResolvedValue({
    data: { signedUrl: "https://storage.example/private" },
    error: null,
  });
});
describe("Download grant enforcement", () => {
  it("refuses a purchased grant at its limit before signing", async () => {
    mocks.results.push({ data: { ...grant, download_count: 1 }, error: null });
    expect(await resolveDownload(token)).toEqual({ ok: false, reason: "limit" });
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("refuses a closed purchased grant before signing", async () => {
    mocks.results.push({ data: { ...grant, closed_at: "2026-12-11" }, error: null });
    expect(await resolveDownload(token)).toEqual({ ok: false, reason: "expired" });
    expect(mocks.sign).not.toHaveBeenCalled();
  });
  it("requires a successful conditional consumption before returning a file", async () => {
    mocks.results.push(
      { data: grant, error: null },
      { data: null, error: null },
      { data: null, error: null },
    );
    expect(await resolveDownload(token)).toEqual({ ok: false, reason: "limit" });
    expect(mocks.filters).toHaveBeenCalledWith("download_count", 0);
    expect(mocks.filters).toHaveBeenCalledWith("closed_at", null);
  });
  it("uses an internal sixty-second link for purchased downloads", async () => {
    mocks.results.push(
      { data: grant, error: null },
      { data: null, error: null },
      { data: { id: "grant" }, error: null },
    );
    expect(await resolveDownload(token)).toEqual({
      ok: true,
      url: "https://storage.example/private",
      proxy: true,
    });
    expect(mocks.sign).toHaveBeenCalledWith("file.exe", 60, { download: "file.exe" });
  });
  it("uses the same protected consumption for free downloads", async () => {
    mocks.results.push(
      { data: null, error: null },
      { data: grant, error: null },
      { data: { id: "grant" }, error: null },
    );
    expect(await resolveDownload(token)).toEqual({
      ok: true,
      url: "https://storage.example/private",
      proxy: true,
    });
    expect(mocks.filters).toHaveBeenCalledWith("download_count", 0);
    expect(mocks.sign).toHaveBeenCalledWith("file.exe", 60, { download: "file.exe" });
  });
  it("refuses free downloads at their limit", async () => {
    mocks.results.push(
      { data: null, error: null },
      { data: { ...grant, download_count: 1 }, error: null },
    );
    expect(await resolveDownload(token)).toEqual({ ok: false, reason: "limit" });
    expect(mocks.sign).not.toHaveBeenCalled();
  });
});
