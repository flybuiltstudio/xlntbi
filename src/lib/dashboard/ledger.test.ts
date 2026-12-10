import { describe, expect, it } from "vitest";
import { financials, inferLedgerColumns, ledgerTree, parseLedger, sampleLedgerRows } from "./ledger";

describe("ledger", () => {
  const rows = sampleLedgerRows("hu");
  const cols = inferLedgerColumns(Object.keys(rows[0]!), rows);
  it("detects Hungarian trial balance columns", () => {
    expect(cols).toMatchObject({ account: "Számlaszám", name: "Megnevezés", openD: "Nyitó T", openC: "Nyitó K", turnD: "Forgalom T", turnC: "Forgalom K", closeD: "Záró T", closeC: "Záró K" });
  });
  it("excludes subtotal rows and builds class nodes", () => {
    const { accounts } = parseLedger([...rows, { Számlaszám: "41", Megnevezés: "Saját tőke", "Záró K": 999 }], cols);
    expect(accounts.some((a) => a.code === "41")).toBe(false);
    const tree = ledgerTree(accounts, {}, "hu");
    expect(tree.find((n) => n.code === "9")?.close).toBe(-33240000);
  });
  it("computes the income statement", () => {
    const f = financials(parseLedger(rows, cols).accounts);
    expect(f.income.salesRevenue).toBe(33000000);
    expect(f.expense.totalExpense).toBe(3100000 + 4200000 + 10848000 + 1200000 + 150000 + 90000);
    expect(f.profitAfterTax).toBe(33240000 - 19588000 - 300000);
    expect(Math.round(f.assets.totalAssets - f.liabilities.totalLiabilities)).toBe(0);
  });
});
