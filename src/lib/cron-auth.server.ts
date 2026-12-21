/**
 * Shared caller verification for the outside-callable endpoints under
 * /api/public/*. The prefix bypasses site auth, so every handler must verify
 * the shared secret itself. The scheduled endpoints accept it in a request
 * header only: a value in the URL ends up in access logs. The Billingo webhook
 * is the one exception, see below.
 */
export function headerSecretMatches(
  request: Request,
  header: string,
  expected: string | undefined,
): boolean {
  if (!expected) return false;
  const provided = request.headers.get(header) ?? "";
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

/** Scheduled maintenance endpoints: `x-cron-secret` header. */
export function cronAuthorized(request: Request): boolean {
  const expected =
    process.env["MAINTENANCE_CRON_TOKEN"] ?? process.env["MAINTENANCE_CRON_SECRET"];
  if (!expected) console.error("MAINTENANCE_CRON_TOKEN nincs beállítva.");
  return headerSecretMatches(request, "x-cron-secret", expected);
}

/**
 * Billingo webhook: `x-webhook-secret` header, or `?secret=` in the URL.
 * Billingo's public documentation describes no way to add a custom header to
 * its webhook calls, so the URL form stays accepted for this one endpoint.
 */
export function billingoWebhookAuthorized(request: Request): boolean {
  const expected = process.env["BILLINGO_WEBHOOK_SECRET"];
  if (!expected) console.error("BILLINGO_WEBHOOK_SECRET nincs beállítva.");
  if (headerSecretMatches(request, "x-webhook-secret", expected)) return true;
  const fromUrl = new URL(request.url).searchParams.get("secret") ?? "";
  return headerSecretMatches(
    new Request("https://local.invalid/", { headers: { "x-webhook-secret": fromUrl } }),
    "x-webhook-secret",
    expected,
  );
}

/** Uniform JSON response for the cron endpoints. */
export function cronJson(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
