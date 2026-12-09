import { it, expect } from "vitest";
import * as XLSX from "xlsx";
import { workbookRows } from "./workbook";
import { monthValue } from "./model";
it("normalises 1904 date-system workbooks to the displayed calendar month", () => {
  const workbook = XLSX.utils.book_new();
  workbook.Workbook = { WBProps: { date1904: true } };
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Date", "Amount"],
    [44561, 100],
  ]);
  const cell = sheet["A2"];
  if (!cell) throw new Error("Missing test date");
  cell.z = "yyyy-mm-dd";
  XLSX.utils.book_append_sheet(workbook, sheet, "Data");
  const reread = XLSX.read(XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }), {
    type: "buffer",
    cellNF: true,
  });
  const rows = workbookRows(reread, XLSX)["Data"];
  expect(rows?.[0]?.["Date"]).toBe("2026-01-01");
  expect(monthValue(rows?.[0]?.["Date"])).toBe("2026-01");
});
