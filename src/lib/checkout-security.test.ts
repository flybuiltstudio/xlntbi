import { describe, expect, it } from "vitest";
import { buildReturnUrl, checkoutSessionMatches } from "./checkout-security";

describe("Checkout security boundaries", () => {
  it("rejects unrelated Lovable sites and localhost destinations", () => {
    for (const destination of [
      "https://attacker.lovable.app",
      "http://localhost:8080",
      "https://xlntbi.hu.attacker.example",
      "https://xlntbi.hu@attacker.example",
    ]) {
      expect(new URL(buildReturnUrl(destination, "ORDER-1", "token")).origin).toBe(
        "https://xlntbi.hu",
      );
    }
  });
  it("allows only exact project origins and always uses the thank-you path", () => {
    for (const origin of [
      "https://xlntbi.hu",
      "https://www.xlntbi.hu",
      "https://xlntbi.lovable.app",
      "https://id-preview--aaee68ce-f7c4-4a40-8d55-94b884c56206.lovable.app",
    ]) {
      const url = new URL(buildReturnUrl(`${origin}/unexpected`, "ORDER-1", "token"));
      expect(url.origin).toBe(origin);
      expect(url.pathname).toBe("/megrendeles/koszonjuk");
    }
  });
  it("requires the stored payment session and environment before lookup", () => {
    const order = { checkout_session_id: "cs_own_session", checkout_environment: "live" };
    expect(checkoutSessionMatches(order, "cs_own_session", "live")).toBe(true);
    expect(checkoutSessionMatches(order, "cs_other_session", "live")).toBe(false);
    expect(checkoutSessionMatches(order, "cs_own_session", "sandbox")).toBe(false);
    expect(
      checkoutSessionMatches(
        { checkout_session_id: null, checkout_environment: null },
        "cs_own_session",
        "live",
      ),
    ).toBe(false);
  });
});
