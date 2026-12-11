import { describe, expect, it } from "vitest";
import {
  buildStatement,
  inferGroups,
  inferJournalColumns,
  monthlyAccounts,
  monthlyStatement,
  openingDataPresent,
} from "./statements";
import type { Account } from "./ledger";

const account = (code: string, open: number, close: number): Account => ({
  code,
  name: code,
  open,
  close,
  td: Math.max(close - open, 0),
  tc: Math.max(open - close, 0),
});

describe("Financial statement modules", () => {
  it("creates a balance sheet and income statement from trial balance accounts", () => {
    const accounts = [
      account("384", 1000, 1600),
      account("411", -1000, -1000),
      account("911", 0, -1000),
      account("541", 0, 400),
    ];
    const result = buildStatement(accounts, inferGroups(accounts), true);
    expect(result.sales).toBe(1000);
    expect(result.profit).toBe(600);
    expect(result.totalAssets).toBe(1600);
    expect(result.totalSources).toBe(1600);
    expect(result.difference).toBe(0);
  });
  it("reconciles cash-flow change without hiding unexplained amounts", () => {
    const accounts = [
      account("384", 1000, 1500),
      account("411", -1000, -1000),
      account("911", 0, -1000),
      account("541", 0, 400),
    ];
    const result = buildStatement(accounts, inferGroups(accounts), true);
    expect(result.cashflow?.change).toBe(500);
    expect(result.cashflow?.operating).toBe(600);
    expect(result.cashflow?.unexplained).toBe(-100);
  });
  it("does not generate cash-flow without opening balances", () => {
    const accounts = [account("384", 0, 1500)];
    expect(buildStatement(accounts, inferGroups(accounts), false).cashflow).toBeNull();
  });
  it("builds monthly movements and cumulative month-end balances from ledger entries", () => {
    const rows = [
      { Account: "384", Date: "2026-01-01", Debit: 1000, Credit: 0, Type: "opening" },
      { Account: "411", Date: "2026-01-01", Debit: 0, Credit: 1000, Type: "opening" },
      { Account: "384", Date: "2026-01-10", Debit: 100, Credit: 0, Type: "" },
      { Account: "911", Date: "2026-01-10", Debit: 0, Credit: 100, Type: "" },
      { Account: "384", Date: "2026-02-10", Debit: 200, Credit: 0, Type: "" },
      { Account: "911", Date: "2026-02-10", Debit: 0, Credit: 200, Type: "" },
    ];
    const columns = inferJournalColumns(Object.keys(rows[0] ?? {}));
    const data = monthlyAccounts(rows, columns, 2026);
    expect(data.periods).toHaveLength(12);
    expect(data.openingPresent).toBe(true);
    const jan = data.periods[0],
      feb = data.periods[1];
    if (!jan || !feb) throw new Error("Missing months");
    const groups = inferGroups(feb.accounts);
    expect(monthlyStatement(jan, groups, true).profit).toBe(100);
    const result = monthlyStatement(feb, groups, true);
    expect(result.profit).toBe(200);
    expect(result.yearToDateProfit).toBe(300);
    expect(result.totalAssets).toBe(1300);
    expect(result.totalSources).toBe(1300);
    expect(result.cashflow?.opening).toBe(1100);
    expect(result.cashflow?.change).toBe(200);
  });
  it("rejects undated journal entries instead of dropping them silently", () => {
    const columns = inferJournalColumns(["Account", "Date", "Debit", "Credit"]);
    expect(
      monthlyAccounts([{ Account: "384", Date: "", Debit: 50, Credit: 0 }], columns, 2026).invalid,
    ).toBe(1);
  });
  it("does not double-count class 5 costs when class 8 is used", () => {
    const accounts = [account("511", 0, 100), account("811", 0, 100), account("911", 0, -200)];
    expect(buildStatement(accounts, inferGroups(accounts), true).profit).toBe(100);
  });
  it("uses only openings from the selected year", () => {
    const columns = inferJournalColumns(["Account", "Date", "Debit", "Credit", "Type"]);
    const rows = [
      { Account: "384", Date: "2025-01-01", Debit: 100, Credit: 0, Type: "opening" },
      { Account: "384", Date: "2026-01-01", Debit: 200, Credit: 0, Type: "opening" },
    ];
    const result = monthlyAccounts(rows, columns, 2026);
    expect(result.periods[0]?.accounts[0]?.open).toBe(200);
    expect(result.openingPresent).toBe(true);
    expect(monthlyAccounts(rows, columns, 2027).openingPresent).toBe(false);
  });
  it("does not treat blank opening columns as known balances", () => {
    const rows = [{ Account: "384", Date: "2026-01-01", Debit: 100, Credit: 0, Opening: "" }];
    expect(openingDataPresent(rows, "Opening", "")).toBe(false);
    expect(
      monthlyAccounts(rows, inferJournalColumns(Object.keys(rows[0] ?? {})), 2026).openingPresent,
    ).toBe(false);
  });
  it("accepts explicit zero and undated annual opening records", () => {
    expect(openingDataPresent([{ Opening: 0 }], "Opening", "")).toBe(true);
    const rows = [{ Account: "384", Date: "", Debit: 0, Credit: 0, Opening: 100 }];
    expect(
      monthlyAccounts(rows, inferJournalColumns(Object.keys(rows[0] ?? {})), 2026).periods[0]
        ?.accounts[0]?.open,
    ).toBe(100);
  });
});
