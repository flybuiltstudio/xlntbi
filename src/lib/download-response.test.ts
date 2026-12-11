import { afterEach, describe, expect, it, vi } from "vitest";
import { streamDownload } from "./download-response";

afterEach(() => vi.unstubAllGlobals());
describe("Protected download response", () => {
  it("streams the file without exposing a reusable storage link", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response("file", {
            headers: {
              "content-type": "application/octet-stream",
              Location: "https://storage.example/private",
            },
          }),
        ),
    );
    const response = await streamDownload(
      "https://storage.example/private",
      new Request("https://xlntbi.hu/api/public/letoltes/token"),
    );
    expect(await response.text()).toBe("file");
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("preserves partial downloads without redirecting", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response("part", {
          status: 206,
          headers: { "content-range": "bytes 0-3/10", "accept-ranges": "bytes" },
        }),
      );
    vi.stubGlobal("fetch", fetcher);
    const response = await streamDownload(
      "https://storage.example/private",
      new Request("https://xlntbi.hu/download", { headers: { Range: "bytes=0-3" } }),
    );
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-3/10");
    expect(new Headers(fetcher.mock.calls[0]?.[1]?.headers).get("range")).toBe("bytes=0-3");
    expect(response.headers.get("location")).toBeNull();
  });
  it("never follows an unexpected storage redirect", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(null, { status: 302, headers: { Location: "https://attacker.example" } }),
        ),
    );
    const response = await streamDownload(
      "https://storage.example/private",
      new Request("https://xlntbi.hu/download"),
    );
    expect(response.headers.get("location")).toBe("/letoltes-hiba?ok=error");
  });
});
