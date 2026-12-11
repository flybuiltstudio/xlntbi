const RETURN_ORIGINS = new Set([
  "https://xlntbi.hu",
  "https://www.xlntbi.hu",
  "https://xlntbi.lovable.app",
  "https://id-preview--aaee68ce-f7c4-4a40-8d55-94b884c56206.lovable.app",
]);

export function buildReturnUrl(requested: string, orderNumber: string, token: string): string {
  let origin = "https://xlntbi.hu";
  try {
    const url = new URL(requested);
    if (RETURN_ORIGINS.has(url.origin)) origin = url.origin;
  } catch {
    // Invalid destinations fall back to the canonical shop.
  }
  return `${origin}/megrendeles/koszonjuk?rendeles=${encodeURIComponent(orderNumber)}&t=${encodeURIComponent(token)}&session_id={CHECKOUT_SESSION_ID}`;
}

export function checkoutSessionMatches(
  order: { checkout_session_id: string | null; checkout_environment: string | null },
  sessionId: string,
  environment: string,
): boolean {
  return Boolean(
    order.checkout_session_id &&
    order.checkout_session_id === sessionId &&
    order.checkout_environment === environment,
  );
}
