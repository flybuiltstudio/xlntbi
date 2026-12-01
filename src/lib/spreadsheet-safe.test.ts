import { describe, expect, it } from "vitest";
import { safeCellKeepPhones } from "./spreadsheet-safe";

describe("safeCellKeepPhones", () => {
  it("keeps plain phone numbers", () => {
    expect(safeCellKeepPhones("+36 30 123 4567")).toBe("+36 30 123 4567");
    expect(safeCellKeepPhones("06-30-1234567")).toBe("06-30-1234567");
  });
  it("neutralises formulas that start with a sign and a digit", () => {
    expect(safeCellKeepPhones('+1+HYPERLINK("x")')).toBe(`'+1+HYPERLINK("x")`);
    expect(safeCellKeepPhones("-1+A1")).toBe("'-1+A1");
    expect(safeCellKeepPhones("=SUM(A1)")).toBe("'=SUM(A1)");
  });
});
