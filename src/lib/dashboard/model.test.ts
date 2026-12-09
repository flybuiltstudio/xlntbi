import { describe, expect, it } from "vitest";
import { filterRows, groupRows, monthValue, numberValue, inferMapping } from "./model";
import { buildReportHTML } from "./export";
const rows = [
  { Date: "2026-01-05", Partner: "A", Amount: 100 },
  { Date: "2026-01-15", Partner: "B", Amount: 200 },
  { Date: "2026-02-02", Partner: "A", Amount: 300 },
];
const mapping = { value: "Amount", category: "Partner", date: "Date" };
describe("dashboard reports", () => {
  it("combines category and month filters", () => {
    expect(filterRows(rows, mapping, { month: "2026-01", category: "A", search: "" })).toEqual([
      rows[0],
    ]);
  });
  it("aggregates the same values into categories and months", () => {
    expect(groupRows(rows, mapping, "category")).toEqual([
      ["A", 400],
      ["B", 200],
    ]);
    expect(groupRows(rows, mapping, "month")).toEqual([
      ["2026-01", 300],
      ["2026-02", 300],
    ]);
  });
  it("recognises selected column roles", () => {
    expect(inferMapping(["Date", "Partner", "Amount"], rows)).toEqual(mapping);
  });
  it("reads Hungarian and English formatted currency amounts", () => {
    expect(numberValue("1 234 567,50 Ft")).toBe(1234567.5);
    expect(numberValue("1,234.50 EUR")).toBe(1234.5);
    expect(numberValue("-125,50")).toBe(-125.5);
  });
  it("converts Excel date serials and Hungarian date strings to months", () => {
    expect(monthValue(46023)).toBe("2026-01");
    expect(monthValue("2026.02.15")).toBe("2026-02");
  });
  it("escapes imported content out of executable HTML", () => {
    const html = buildReportHTML(
      {
        rows: [{ Partner: "</script><script>alert(1)</script>" }],
        headers: ["Partner"],
        mapping,
        filters: { category: "", month: "", search: "" },
        title: "<img onerror=alert(1)>",
        currency: "HUF",
        lang: "hu",
      },
      "",
    );
    expect(html).not.toContain("</script><script>alert(1)");
    expect(html).toContain("\\u003c/script>");
  });
});
