/** Streams without revealing the reusable storage credential or redirects. */
export async function streamDownload(url: string, request: Request): Promise<Response> {
  const headers = new Headers();
  const range = request.headers.get("range");
  if (range) headers.set("range", range);
  const upstream = await fetch(url, { headers, redirect: "manual", signal: request.signal });
  if (upstream.status !== 200 && upstream.status !== 206 && upstream.status !== 416) {
    return new Response(null, {
      status: 302,
      headers: { Location: "/letoltes-hiba?ok=error", "Cache-Control": "no-store" },
    });
  }
  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  for (const key of [
    "content-type",
    "content-length",
    "content-disposition",
    "content-range",
    "accept-ranges",
  ]) {
    const value = upstream.headers.get(key);
    if (value) responseHeaders.set(key, value);
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}
