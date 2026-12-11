import { describe, expect, it } from "vitest";
import { sampleStatementRows } from "./statement-samples";
import { inferLedgerColumns, parseLedger } from "./ledger";
import {
  buildStatement,
  inferGroups,
  inferJournalColumns,
  monthlyAccounts,
  monthlyStatement,
  openingDataPresent,
} from "./statements";

describe.each(["hu", "en"] as const)("statement samples (%s)", (lang) => {
  it("provides a balanced annual statement with known opening cash", () => {
    const rows = sampleStatementRows(false, lang);
    const columns = inferLedgerColumns(Object.keys(rows[0] ?? {}), rows);
    const { accounts } = parseLedger(rows, columns);
    const known = openingDataPresent(rows, columns.openD, columns.openC);
    const report = buildStatement(accounts, inferGroups(accounts), known);
    expect(known).toBe(true);
    expect(report.unmapped).toEqual([]);
    expect(report.difference).toBe(0);
    expect(report.cashflow?.opening).toBe(1000000);
    expect(accounts.find((a) => a.code === "384")?.close).toBe(4180000);
  });
  it("provides twelve balanced monthly statements with opening balances", () => {
    const rows = sampleStatementRows(true, lang);
    const columns = inferJournalColumns(Object.keys(rows[0] ?? {}));
    const data = monthlyAccounts(rows, columns, 2026);
    expect(data.invalid).toBe(0);
    expect(data.openingPresent).toBe(true);
    expect(data.periods).toHaveLength(12);
    expect(data.periods.map((p) => p.month)).toEqual(
      Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`),
    );
    for (const period of data.periods) {
      const report = monthlyStatement(period, inferGroups(period.accounts), data.openingPresent);
      expect(report.unmapped).toEqual([]);
      expect(report.difference).toBe(0);
      expect(report.cashflow).not.toBeNull();
    }
    expect(data.periods[0]?.accounts.find((a) => a.code === "384")?.close).toBe(1210000);
    expect(data.periods[11]?.accounts.find((a) => a.code === "384")?.close).toBe(4180000);
  });
});
