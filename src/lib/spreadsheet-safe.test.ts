import { describe, expect, it } from "vitest";
import { safeCell, safeCellKeepPhones } from "./spreadsheet-safe";

describe("safeCellKeepPhones", () => {
  it("keeps plain phone numbers", () => {
    expect(safeCellKeepPhones("+36 30 123 4567")).toBe("'+36 30 123 4567");
    expect(safeCellKeepPhones("06-30-1234567")).toBe("06-30-1234567");
  });
  it("neutralises numeric-looking arithmetic in every export", () => {
    for (const value of ["-1+1", "+1-2", "-1-2", ' +1+HYPERLINK("x")', "\t=1+1"]) {
      expect(safeCell(value)).toBe(`'${value}`);
      expect(safeCellKeepPhones(value)).toBe(`'${value}`);
    }
    expect(safeCell(-123)).toBe(-123);
  });
  it("neutralises formulas that start with a sign and a digit", () => {
    expect(safeCellKeepPhones('+1+HYPERLINK("x")')).toBe(`'+1+HYPERLINK("x")`);
    expect(safeCellKeepPhones("-1+A1")).toBe("'-1+A1");
    expect(safeCellKeepPhones("=SUM(A1)")).toBe("'=SUM(A1)");
  });
});
