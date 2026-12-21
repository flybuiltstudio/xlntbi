import { describe, expect, it } from "vitest";

import { auditNeedsNotice } from "./catalog-audit-cron";

describe("weekly catalog audit notice", () => {
  it("stays silent only when nothing was found or repaired", () => {
    expect(auditNeedsNotice({ errorCount: 0, warnCount: 0, fixedCount: 0 })).toBe(false);
  });

  it("reports warning-only runs, such as a Stripe name mismatch", () => {
    expect(auditNeedsNotice({ errorCount: 0, warnCount: 5, fixedCount: 0 })).toBe(true);
  });

  it("reports what the run repaired on its own", () => {
    expect(auditNeedsNotice({ errorCount: 0, warnCount: 0, fixedCount: 1 })).toBe(true);
  });

  it("reports errors and Stripe read failures", () => {
    expect(auditNeedsNotice({ errorCount: 1, warnCount: 0, fixedCount: 0 })).toBe(true);
    expect(
      auditNeedsNotice({ errorCount: 0, warnCount: 0, fixedCount: 0, stripeError: "down" }),
    ).toBe(true);
  });
});
