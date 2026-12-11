import { monthValue, numberValue, type DataRow } from "./model";
import type { Account } from "./ledger";

export type Group =
  | "fixed"
  | "inventory"
  | "receivable"
  | "securities"
  | "cash"
  | "prepayment"
  | "equity"
  | "provision"
  | "longDebt"
  | "shortDebt"
  | "accrual"
  | "sales"
  | "ownWork"
  | "otherIncome"
  | "financialIncome"
  | "material"
  | "personnel"
  | "depreciation"
  | "otherExpense"
  | "financialExpense"
  | "tax"
  | "ignore";
export const GROUPS: [Group, string, string][] = [
  ["fixed", "Befektetett eszközök", "Non-current assets"],
  ["inventory", "Készletek", "Inventories"],
  ["receivable", "Követelések", "Receivables"],
  ["securities", "Értékpapírok", "Securities"],
  ["cash", "Pénzeszközök", "Cash"],
  ["prepayment", "Aktív elhatárolások", "Prepayments"],
  ["equity", "Saját tőke", "Equity"],
  ["provision", "Céltartalékok", "Provisions"],
  ["longDebt", "Hosszú lejáratú kötelezettségek", "Long-term liabilities"],
  ["shortDebt", "Rövid lejáratú kötelezettségek", "Short-term liabilities"],
  ["accrual", "Passzív elhatárolások", "Accruals"],
  ["sales", "Nettó árbevétel", "Net sales"],
  ["ownWork", "Aktivált saját teljesítmény", "Own work capitalised"],
  ["otherIncome", "Egyéb bevételek", "Other income"],
  ["financialIncome", "Pénzügyi bevételek", "Financial income"],
  ["material", "Anyagjellegű ráfordítások", "Material expenses"],
  ["personnel", "Személyi ráfordítások", "Personnel expenses"],
  ["depreciation", "Értékcsökkenés", "Depreciation"],
  ["otherExpense", "Egyéb ráfordítások", "Other expenses"],
  ["financialExpense", "Pénzügyi ráfordítások", "Financial expenses"],
  ["tax", "Adófizetési kötelezettség", "Income tax"],
  ["ignore", "Kihagyva / technikai számla", "Excluded / technical account"],
];
export function defaultGroup(code: string, class8: boolean): Group | "" {
  const prefixes: [string, Group][] = [
    ["1", "fixed"],
    ["2", "inventory"],
    ["31", "receivable"],
    ["32", "receivable"],
    ["33", "receivable"],
    ["34", "receivable"],
    ["35", "receivable"],
    ["36", "receivable"],
    ["37", "securities"],
    ["38", "cash"],
    ["39", "prepayment"],
    ["41", "equity"],
    ["42", "provision"],
    ["43", "longDebt"],
    ["44", "longDebt"],
    ["45", "shortDebt"],
    ["46", "shortDebt"],
    ["47", "shortDebt"],
    ["48", "accrual"],
    ["91", "sales"],
    ["92", "sales"],
    ["93", "sales"],
    ["94", "sales"],
    ["95", "sales"],
    ["96", "otherIncome"],
    ["97", "financialIncome"],
    ["81", "material"],
    ["82", "personnel"],
    ["83", "depreciation"],
    ["86", "otherExpense"],
    ["87", "financialExpense"],
    ["89", "tax"],
    ["0", "ignore"],
    ["6", "ignore"],
    ["7", "ignore"],
  ];
  if (class8 && code.startsWith("5")) return "ignore";
  if (!class8)
    prefixes.push(
      ["51", "material"],
      ["52", "material"],
      ["53", "material"],
      ["54", "personnel"],
      ["55", "personnel"],
      ["56", "personnel"],
      ["57", "depreciation"],
      ["58", "ownWork"],
      ["59", "ignore"],
    );
  return prefixes.find(([p]) => code.startsWith(p))?.[1] ?? "";
}
export function inferGroups(accounts: Account[]): Record<string, Group | ""> {
  const class8 = accounts.some(
    (a) => /^(81|82|83)/.test(a.code) && (a.td !== 0 || a.tc !== 0 || a.close !== 0),
  );
  return Object.fromEntries(accounts.map((a) => [a.code, defaultGroup(a.code, class8)]));
}
export type Statement = ReturnType<typeof buildStatement>;
export function buildStatement(
  accounts: Account[],
  groups: Record<string, Group | "">,
  openingKnown: boolean,
) {
  const sum = (g: Group, opening = false) =>
    accounts
      .filter((a) => groups[a.code] === g)
      .reduce((s, a) => s + (opening ? a.open : a.close), 0);
  const income = (g: Group) => -sum(g);
  const sales = income("sales"),
    ownWork = income("ownWork"),
    otherIncome = income("otherIncome"),
    financialIncome = income("financialIncome");
  const material = sum("material"),
    personnel = sum("personnel"),
    depreciation = sum("depreciation"),
    otherExpense = sum("otherExpense"),
    financialExpense = sum("financialExpense"),
    tax = sum("tax");
  const operating =
    sales + ownWork + otherIncome - material - personnel - depreciation - otherExpense;
  const beforeTax = operating + financialIncome - financialExpense,
    profit = beforeTax - tax;
  const assets: Group[] = ["fixed", "inventory", "receivable", "securities", "cash", "prepayment"];
  const debts: Group[] = ["equity", "provision", "longDebt", "shortDebt", "accrual"];
  const resultOutstanding = accounts.some(
    (a) =>
      [
        "sales",
        "ownWork",
        "otherIncome",
        "financialIncome",
        "material",
        "personnel",
        "depreciation",
        "otherExpense",
        "financialExpense",
        "tax",
      ].includes(groups[a.code] ?? "") && a.close !== 0,
  );
  const balance = Object.fromEntries(
    [...assets, ...debts].map((g) => [g, assets.includes(g) ? sum(g) : -sum(g)]),
  ) as Record<Group, number>;
  const totalAssets = assets.reduce((s, g) => s + balance[g], 0);
  const totalSources = debts.reduce((s, g) => s + balance[g], 0) + (resultOutstanding ? profit : 0);
  const delta = (g: Group) => sum(g) - sum(g, true);
  // An indirect reconciliation, not a fabricated statutory cash-flow statement.
  const workingCapital =
    -delta("inventory") -
    delta("receivable") -
    delta("prepayment") -
    delta("shortDebt") -
    delta("accrual") -
    delta("provision");
  const operatingCash = profit + depreciation + workingCapital;
  const investing = -delta("fixed") - depreciation - delta("securities");
  const financing = -delta("longDebt") - delta("equity");
  const cashChange = delta("cash");
  return {
    sales,
    ownWork,
    otherIncome,
    financialIncome,
    material,
    personnel,
    depreciation,
    otherExpense,
    financialExpense,
    tax,
    operating,
    beforeTax,
    profit,
    balance,
    totalAssets,
    totalSources,
    difference: totalAssets - totalSources,
    resultOutstanding,
    cashflow: openingKnown
      ? {
          opening: sum("cash", true),
          closing: sum("cash"),
          profit,
          depreciation,
          workingCapital,
          operating: operatingCash,
          investing,
          financing,
          change: cashChange,
          unexplained: cashChange - operatingCash - investing - financing,
        }
      : null,
    unmapped: accounts.filter((a) => !groups[a.code]).map((a) => a.code),
  };
}
export type JournalColumns = {
  account: string;
  name: string;
  date: string;
  debit: string;
  credit: string;
  opening: string;
  openingCredit: string;
  kind: string;
};
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
export function inferJournalColumns(headers: string[]): JournalColumns {
  const find = (rx: RegExp) => headers.find((h) => rx.test(norm(h))) ?? "";
  return {
    account: find(
      /^(szamlaszam|fokonyviszamla|fokonyviszam|accountid|account|accountcode|accountnumber)$/,
    ),
    name: find(/^(megnevezes|szamlanev|accountname|name|description)$/),
    date: find(/^(konyvelesidatum|teljesitesidatum|datum|postingdate|transactiondate|date)$/),
    debit: find(/^(tartozik|tartozikosszeg|debit|debitamount|forgalomt)$/),
    credit: find(/^(kovetel|kovetelosszeg|credit|creditamount|forgalomk)$/),
    opening: find(/^(nyito|nyitot|opening|openingdebitbalance|openingdebit)$/),
    openingCredit: find(/^(nyitok|openingcreditbalance|openingcredit)$/),
    kind: find(/^(tipus|teteltipus|type|entrytype)$/),
  };
}
export type MonthlyPeriod = { month: string; accounts: Account[] };
export function openingDataPresent(rows: DataRow[], debit: string, credit: string): boolean {
  return rows.some((r) =>
    [debit, credit].some(
      (k) => Boolean(k) && String(r[k] ?? "").trim() !== "" && /[0-9]/.test(String(r[k])),
    ),
  );
}
export function monthlyAccounts(
  rows: DataRow[],
  cols: JournalColumns,
  year: number,
): { periods: MonthlyPeriod[]; invalid: number; openingPresent: boolean } {
  const opens = new Map<string, number>(),
    names = new Map<string, string>(),
    entries: { code: string; month: string; debit: number; credit: number }[] = [];
  let invalid = 0,
    openingPresent = false;
  for (const r of rows) {
    const code = String(r[cols.account] ?? "")
      .trim()
      .replace(/[\s.-]/g, "");
    if (!/^\d+$/.test(code)) {
      invalid++;
      continue;
    }
    const name = String(r[cols.name] ?? "");
    if (name) names.set(code, name);
    const kind = norm(String(r[cols.kind] ?? ""));
    const openingRow = ["nyito", "opening"].includes(kind);
    const month = monthValue(r[cols.date]);
    if (month && Number(month.slice(0, 4)) !== year) continue;
    const hasOpening = openingDataPresent([r], cols.opening, cols.openingCredit);
    if (hasOpening) {
      // Undated annual-opening rows explicitly belong to the year selected by the user.
      opens.set(
        code,
        (opens.get(code) ?? 0) + numberValue(r[cols.opening]) - numberValue(r[cols.openingCredit]),
      );
      openingPresent = true;
    }
    if (openingRow) {
      if (!month) {
        invalid++;
        continue;
      }
      if (openingDataPresent([r], cols.debit, cols.credit)) {
        opens.set(
          code,
          (opens.get(code) ?? 0) + numberValue(r[cols.debit]) - numberValue(r[cols.credit]),
        );
        openingPresent = true;
      }
      continue;
    }
    if (!month) {
      if (hasOpening && !numberValue(r[cols.debit]) && !numberValue(r[cols.credit])) continue;
      invalid++;
      continue;
    }
    if (Number(month.slice(0, 4)) !== year) continue;
    entries.push({
      code,
      month,
      debit: numberValue(r[cols.debit]),
      credit: numberValue(r[cols.credit]),
    });
  }
  const codes = [...new Set([...opens.keys(), ...entries.map((e) => e.code)])];
  const totals = new Map<string, { td: number; tc: number }>();
  for (const e of entries) {
    const k = `${e.code}:${e.month}`,
      v = totals.get(k) ?? { td: 0, tc: 0 };
    v.td += e.debit;
    v.tc += e.credit;
    totals.set(k, v);
  }
  const running = new Map(opens);
  const periods: MonthlyPeriod[] = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    return {
      month,
      accounts: codes.map((code) => {
        const open = running.get(code) ?? 0;
        const { td, tc } = totals.get(`${code}:${month}`) ?? { td: 0, tc: 0 };
        running.set(code, open + td - tc);
        return { code, name: names.get(code) ?? "", open, td, tc, close: open + td - tc };
      }),
    };
  });
  return { periods, invalid, openingPresent };
}
/** For monthly income figures use current-month movement, while the balance remains cumulative. */
export function monthlyStatement(
  period: MonthlyPeriod,
  groups: Record<string, Group | "">,
  openingKnown: boolean,
) {
  const incomeGroups = new Set([
    "sales",
    "ownWork",
    "otherIncome",
    "financialIncome",
    "material",
    "personnel",
    "depreciation",
    "otherExpense",
    "financialExpense",
    "tax",
  ]);
  const monthly = buildStatement(
    period.accounts.map((a) =>
      incomeGroups.has(groups[a.code] ?? "") ? { ...a, close: a.td - a.tc } : a,
    ),
    groups,
    openingKnown,
  );
  const cumulative = buildStatement(period.accounts, groups, openingKnown);
  // The monthly balance includes the year-to-date result, not only the selected month's result.
  return {
    ...monthly,
    balance: cumulative.balance,
    totalAssets: cumulative.totalAssets,
    totalSources: cumulative.totalSources,
    difference: cumulative.difference,
    yearToDateProfit: cumulative.profit,
  };
}
