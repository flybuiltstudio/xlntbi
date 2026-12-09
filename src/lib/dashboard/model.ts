export type Cell = string | number;
export type DataRow = Record<string, Cell>;
export type Mapping = { value: string; category: string; date: string };
export type Filters = { category: string; month: string; search: string };

export function numberValue(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  let text = String(value ?? "")
    .trim()
    .replace(/[^\d.,+\-]/g, "");
  if (text.includes(",") && text.includes(".")) {
    text =
      text.lastIndexOf(",") > text.lastIndexOf(".")
        ? text.replace(/\./g, "").replace(",", ".")
        : text.replace(/,/g, "");
  } else if (text.includes(",")) text = text.replace(",", ".");
  const result = Number(text);
  return Number.isFinite(result) ? result : 0;
}

export function monthValue(value: unknown): string {
  if (typeof value === "number" && value > 20000 && value < 100000) {
    return new Date(Date.UTC(1899, 11, 30) + value * 86400000).toISOString().slice(0, 7);
  }
  const text = String(value ?? "").trim();
  const match = /^(\d{4})[-./](\d{1,2})(?:[-./]|$)/.exec(text);
  if (!match) return "";
  const month = Number(match[2]);
  return month >= 1 && month <= 12 ? `${match[1]}-${String(month).padStart(2, "0")}` : "";
}

export function inferMapping(headers: string[], rows: DataRow[]): Mapping {
  const sample = rows.slice(0, 30);
  const value =
    headers.find((h) =>
      /összeg|arbevetel|árbevétel|amount|revenue|sales|forgalom|érték/i.test(h),
    ) ??
    headers.find((h) =>
      sample.some((r) => typeof r[h] === "number" && !/date|dátum|év/i.test(h)),
    ) ??
    headers[0] ??
    "";
  const date = headers.find((h) => /dátum|date|hónap|month/i.test(h)) ?? "";
  const category =
    headers.find((h) => /partner|vevő|customer|category|kategória|termék|product/i.test(h)) ??
    headers.find((h) => h !== value && h !== date) ??
    "";
  return { value, category, date };
}

export function filterRows(
  rows: DataRow[],
  mapping: Mapping,
  filters: Filters,
  parseMonth = monthValue,
): DataRow[] {
  return rows.filter(
    (row) =>
      (!filters.category || String(row[mapping.category] ?? "") === filters.category) &&
      (!filters.month || parseMonth(row[mapping.date]) === filters.month) &&
      (!filters.search ||
        Object.values(row).some((v) =>
          String(v).toLocaleLowerCase().includes(filters.search.toLocaleLowerCase()),
        )),
  );
}

export function groupRows(
  rows: DataRow[],
  mapping: Mapping,
  kind: "category" | "month",
  parseMonth = monthValue,
  parseNumber = numberValue,
): Array<[string, number]> {
  const totals = new Map<string, number>();
  for (const row of rows) {
    const key =
      kind === "month" ? parseMonth(row[mapping.date]) : String(row[mapping.category] ?? "");
    if (key) totals.set(key, (totals.get(key) ?? 0) + parseNumber(row[mapping.value]));
  }
  return [...totals].sort((a, b) => (kind === "month" ? a[0].localeCompare(b[0]) : b[1] - a[1]));
}

export function sampleRows(): DataRow[] {
  return Array.from({ length: 48 }, (_, i) => ({
    Dátum: `2026-${String(Math.floor(i / 4) + 1).padStart(2, "0")}-${String((i % 4) * 5 + 3).padStart(2, "0")}`,
    Partner:
      ["Minta partner A", "Minta partner B", "Minta partner C", "Minta partner D"][i % 4] ?? "",
    Termék: ["Minta termék 1", "Minta termék 2"][i % 2] ?? "",
    Mennyiség: (i % 5) + 1,
    Összeg: 45000 + ((i * 13750) % 210000),
  }));
}
