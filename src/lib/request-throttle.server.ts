import { getRequestHeader } from "@tanstack/react-start/server";

/** Only the edge-supplied address is used; forwarded client headers are ignored. */
export function trustedClientIp(): string {
  return getRequestHeader("cf-connecting-ip")?.trim() || "unknown";
}

/** Throttle request attempts, never inspect private purchase/download history. */
export async function consumeRequestAttempt(
  scope: string,
  seconds: number,
  maximum: number,
): Promise<boolean> {
  const bytes = new TextEncoder().encode(`${scope}:${trustedClientIp()}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("consume_request_attempt", {
    _key: key,
    _window_seconds: seconds,
    _maximum: maximum,
  });
  return !error && data === true;
}
