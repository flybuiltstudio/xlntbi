import type * as XLSX from "xlsx";
import type { DataRow } from "./model";

export function workbookRows(
  workbook: XLSX.WorkBook,
  library: typeof XLSX,
): Record<string, DataRow[]> {
  const data: Record<string, DataRow[]> = {};
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name];
    if (!sheet) continue;
    for (const [key, cell] of Object.entries(sheet)) {
      if (
        key.startsWith("!") ||
        cell.t !== "n" ||
        typeof cell.v !== "number" ||
        !cell.z ||
        !library.SSF.is_date(cell.z)
      )
        continue;
      const date = library.SSF.parse_date_code(cell.v, {
        date1904: workbook.Workbook?.WBProps?.date1904 === true,
      });
      if (!date) continue;
      cell.t = "s";
      cell.v = `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
      delete cell.w;
      delete cell.z;
    }
    data[name] = library.utils.sheet_to_json<DataRow>(sheet, { defval: "", raw: true });
  }
  return data;
}
