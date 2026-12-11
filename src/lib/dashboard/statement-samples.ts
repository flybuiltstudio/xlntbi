import type { DataRow } from "./model";
import { inferJournalColumns, monthlyAccounts } from "./statements";

/** Fictional, balanced entries used only when the visitor requests sample data. */
export function sampleStatementRows(monthly: boolean, lang: "hu" | "en"): DataRow[] {
  const en = lang === "en";
  const account = en ? "Account" : "Számlaszám";
  const name = en ? "Name" : "Megnevezés";
  const date = en ? "Posting date" : "Könyvelési dátum";
  const debit = en ? "Debit" : "Tartozik";
  const credit = en ? "Credit" : "Követel";
  const kind = en ? "Entry type" : "Tételtípus";
  const names: Record<string, string> = {
    "384": en ? "Bank account" : "Bankszámla",
    "411": en ? "Share capital" : "Jegyzett tőke",
    "521": en ? "Rental fees" : "Bérleti díjak",
    "911": en ? "Sales revenue" : "Értékesítés árbevétele",
  };
  const rows: DataRow[] = [];
  function entry(code: string, postingDate: string, dr: number, cr: number, opening = false) {
    rows.push({
      [account]: code,
      [name]: names[code] ?? code,
      [date]: postingDate,
      [debit]: dr,
      [credit]: cr,
      [kind]: opening ? (en ? "opening" : "nyitó") : en ? "movement" : "forgalom",
    });
  }
  entry("384", "2026-01-01", 1000000, 0, true);
  entry("411", "2026-01-01", 0, 1000000, true);
  for (let month = 1; month <= 12; month++) {
    const postingDate = `2026-${String(month).padStart(2, "0")}-15`;
    const sales = 300000 + month * 10000;
    entry("384", postingDate, sales, 0);
    entry("911", postingDate, 0, sales);
    entry("521", postingDate, 100000, 0);
    entry("384", postingDate, 0, 100000);
  }
  if (monthly) return rows;
  const columns = inferJournalColumns(Object.keys(rows[0] ?? {}));
  const accounts = monthlyAccounts(rows, columns, 2026).periods.at(-1)?.accounts ?? [];
  return accounts.map((a) => ({
    [account]: a.code,
    [name]: a.name,
    [en ? "Opening Dr" : "Nyitó T"]: a.code === "384" ? 1000000 : 0,
    [en ? "Opening Cr" : "Nyitó K"]: a.code === "411" ? 1000000 : 0,
    [en ? "Closing Dr" : "Záró T"]: Math.max(a.close, 0),
    [en ? "Closing Cr" : "Záró K"]: Math.max(-a.close, 0),
  }));
}
