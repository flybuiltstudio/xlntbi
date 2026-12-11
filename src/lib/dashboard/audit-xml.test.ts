import { describe, expect, it } from "vitest";
import { auditAccountCode } from "./audit-xml";

describe("AuditXML account code variants", () => {
  it("uses Kod when TKod is empty in the new export format", () => {
    expect(auditAccountCode("111", "")).toBe("111");
  });
  it("keeps TKod when Kod is an internal identifier", () => {
    expect(auditAccountCode("42", "3841/1")).toBe("38411");
  });
  it("treats a whitespace-only TKod as missing", () => {
    expect(auditAccountCode(" 384.1/1 ", "  ")).toBe("38411");
  });
});
