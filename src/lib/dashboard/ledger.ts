import { numberValue, type DataRow } from "./model";

export type LedgerColumns = {
  account: string;
  name: string;
  openD: string;
  openC: string;
  turnD: string;
  turnC: string;
  closeD: string;
  closeC: string;
};
export type Account = { code: string; name: string; open: number; td: number; tc: number; close: number };
export type LedgerNode = Account & { depth: number; parent: string; leaf: boolean };

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[_.]/g, " ").trim();

export const CLASS_NAMES: Record<string, [string, string]> = {
  "1": ["Befektetett eszközök", "Non-current assets"],
  "2": ["Készletek", "Inventories"],
  "3": ["Követelések, pénzeszközök, aktív elhatárolások", "Receivables, cash and prepayments"],
  "4": ["Saját tőke, céltartalékok, kötelezettségek", "Equity, provisions and liabilities"],
  "5": ["Költségnemek", "Costs by nature"],
  "6": ["Költséghelyek, általános költségek", "Cost centres, overheads"],
  "7": ["Tevékenységek költségei", "Activity costs"],
  "8": ["Értékesítés elszámolt önköltsége és ráfordítások", "Cost of sales and expenses"],
  "9": ["Értékesítés árbevétele, bevételek", "Revenue and income"],
  "0": ["Nyilvántartási számlák", "Memorandum accounts"],
};

/** Detects trial balance columns from header names. Single signed columns go in the debit slot. */
export function inferLedgerColumns(headers: string[], rows: DataRow[]): LedgerColumns {
  const cols: LedgerColumns = { account: "", name: "", openD: "", openC: "", turnD: "", turnC: "", closeD: "", closeC: "" };
  for (const h of headers) {
    const n = norm(h);
    if (!cols.account && /(szamlaszam|szamla ?sz|fokonyvi ?(szam|sz)|^szamla$|^fokonyvi szamla$|account ?(no|number|code)?$|^code$|^kod$)/.test(n)) {
      cols.account = h;
      continue;
    }
    const phase = /nyito|opening|open/.test(n) ? "open" : /forgalom|turnover|movement|period/.test(n) ? "turn" : /zaro|closing|egyenleg|balance/.test(n) ? "close" : "";
    if (phase) {
      const side = /tartozik|debit|\bt\b|\bdr\b/.test(n) ? "D" : /kovetel|credit|\bk\b|\bcr\b/.test(n) ? "C" : "D";
      const key = `${phase}${side}` as keyof LedgerColumns;
      if (!cols[key]) cols[key] = h;
      continue;
    }
    if (!cols.name && /(megnevezes|nev|name|description|szoveg)/.test(n)) cols.name = h;
  }
  if (!cols.account)
    cols.account =
      headers.find((h) => rows.slice(0, 30).filter((r) => /^\d{1,8}$/.test(String(r[h] ?? "").trim())).length >= Math.min(5, rows.length)) ?? "";
  return cols;
}

/** Leaf accounts of a trial balance; rows whose code prefixes another code are subtotals and are excluded. */
export function parseLedger(rows: DataRow[], cols: LedgerColumns) {
  const names: Record<string, string> = {};
  const all: Account[] = [];
  for (const r of rows) {
    const code = String(r[cols.account] ?? "").replace(/[\s.-]/g, "");
    if (!/^\d+$/.test(code)) continue;
    const v = (k: keyof LedgerColumns) => (cols[k] ? numberValue(r[cols[k]]) : 0);
    const open = v("openD") - v("openC");
    let td = v("turnD");
    let tc = v("turnC");
    const hasClose = Boolean(cols.closeD || cols.closeC);
    const close = hasClose ? v("closeD") - v("closeC") : open + td - tc;
    if (!cols.turnD && !cols.turnC && hasClose) {
      const diff = close - open;
      td = Math.max(diff, 0);
      tc = Math.max(-diff, 0);
    } else if (cols.turnD && !cols.turnC) {
      // single signed turnover column
      const net = td;
      td = Math.max(net, 0);
      tc = Math.max(-net, 0);
    }
    const name = String(r[cols.name] ?? "").trim();
    if (name) names[code] = name;
    all.push({ code, name, open, td, tc, close });
  }
  const codes = all.map((a) => a.code);
  const accounts = all.filter((a) => !codes.some((c) => c !== a.code && c.startsWith(a.code)));
  return { accounts, names };
}

export function ledgerTree(accounts: Account[], names: Record<string, string>, lang: "hu" | "en"): LedgerNode[] {
  const map = new Map<string, LedgerNode>();
  for (const a of accounts) {
    const prefixes = [1, 2, 3].filter((l) => l < a.code.length).map((l) => a.code.slice(0, l));
    prefixes.forEach((p, i) => {
      let node = map.get(p);
      if (!node) {
        const fallback =
          p.length === 1
            ? (CLASS_NAMES[p]?.[lang === "en" ? 1 : 0] ?? "")
            : lang === "en" ? `Account group ${p}` : `${p} számlacsoport`;
        node = { code: p, name: names[p] ?? fallback, open: 0, td: 0, tc: 0, close: 0, depth: i, parent: prefixes[i - 1] ?? "", leaf: false };
        map.set(p, node);
      }
      node.open += a.open;
      node.td += a.td;
      node.tc += a.tc;
      node.close += a.close;
    });
    map.set(a.code, { ...a, name: a.name || names[a.code] || "", depth: prefixes.length, parent: prefixes.at(-1) ?? "", leaf: true });
  }
  return [...map.values()].sort((x, y) => (x.code < y.code ? -1 : x.code > y.code ? 1 : 0));
}

export type Financials = ReturnType<typeof financials>;

/** Income statement and balance sheet summary from closing balances (Hungarian chart of accounts). */
export function financials(accounts: Account[]) {
  const sum = (...prefixes: string[]) =>
    accounts.filter((a) => prefixes.some((p) => a.code.startsWith(p))).reduce((s, a) => s + a.close, 0);
  const salesRevenue = -sum("91", "92", "93", "94", "95");
  const otherIncome = -sum("96");
  const financialIncome = -sum("97");
  const extraIncome = -sum("98", "99");
  const totalIncome = salesRevenue + otherIncome + financialIncome + extraIncome;
  const useClass8 = sum("81", "82", "83") !== 0;
  const material = useClass8 ? sum("81") : sum("51", "52");
  const personnel = useClass8 ? sum("82") : sum("53", "54", "55", "56");
  const depreciation = useClass8 ? sum("83") : sum("57");
  const cogs = sum("84", "85");
  const otherExpense = sum("86");
  const financialExpense = sum("87");
  const extraExpense = sum("88");
  const tax = sum("89");
  const totalExpense = material + personnel + depreciation + cogs + otherExpense + financialExpense + extraExpense;
  const profitBeforeTax = totalIncome - totalExpense;
  const profitAfterTax = profitBeforeTax - tax;
  const fixedAssets = sum("1");
  const inventories = sum("2");
  const receivables = sum("31", "32", "33", "34", "35", "36", "37");
  const cash = sum("38");
  const prepayments = sum("39");
  const totalAssets = fixedAssets + inventories + receivables + cash + prepayments;
  const equityBooked = -sum("41");
  // Before year-end closing the result still sits on classes 5–9, so add it to equity.
  const equity = equityBooked + (accounts.some((a) => /^[5-9]/.test(a.code) && a.close !== 0) ? profitAfterTax : 0);
  const provisions = -sum("42");
  const longLiabilities = -sum("43", "44");
  const shortLiabilities = -sum("45", "46", "47");
  const accruals = -sum("48", "49");
  const totalLiabilities = equity + provisions + longLiabilities + shortLiabilities + accruals;
  const ratio = (a: number, b: number) => (b ? a / b : null);
  return {
    income: { salesRevenue, otherIncome, financialIncome, extraIncome, totalIncome },
    expense: { material, personnel, depreciation, cogs, otherExpense, financialExpense, extraExpense, totalExpense, tax },
    profitBeforeTax,
    profitAfterTax,
    assets: { fixedAssets, inventories, receivables, cash, prepayments, totalAssets },
    liabilities: { equity, provisions, longLiabilities, shortLiabilities, accruals, totalLiabilities },
    ratios: {
      netMargin: ratio(profitAfterTax, salesRevenue),
      equityRatio: ratio(equity, totalAssets),
      debtRatio: ratio(longLiabilities + shortLiabilities, totalAssets),
      liquidity: ratio(inventories + receivables + cash, shortLiabilities),
    },
  };
}

export function sampleLedgerRows(lang: "hu" | "en"): DataRow[] {
  const en = lang === "en";
  const base: [string, string, string, number, number, number][] = [
    ["1131", "Vagyoni értékű jogok", "Intangible rights", 2000000, 0, 0],
    ["1411", "Termelő gépek, berendezések", "Machinery and equipment", 8000000, 1500000, 0],
    ["1492", "Gépek értékcsökkenése", "Accumulated depreciation of machinery", -2400000, 0, 1200000],
    ["211", "Nyersanyagok", "Raw materials", 1200000, 3400000, 3100000],
    ["311", "Belföldi vevők", "Domestic customers", 4500000, 38100000, 36900000],
    ["381", "Pénztár", "Cash on hand", 150000, 2000000, 1900000],
    ["384", "Elszámolási betétszámla", "Current bank account", 6300000, 37000000, 33800000],
    ["411", "Jegyzett tőke", "Share capital", -3000000, 0, 0],
    ["413", "Eredménytartalék", "Retained earnings", 0, 0, 0],
    ["454", "Belföldi szállítók", "Domestic suppliers", -3100000, 14200000, 15000000],
    ["4621", "Személyi jövedelemadó elszámolása", "Personal income tax", -400000, 2400000, 2450000],
    ["467", "Fizetendő általános forgalmi adó", "Output VAT", -600000, 6000000, 6350000],
    ["471", "Jövedelemelszámolási számla", "Payroll clearing", -700000, 8400000, 8500000],
    ["511", "Vásárolt anyagok költségei", "Purchased materials", 0, 3100000, 0],
    ["521", "Bérleti díjak", "Rental fees", 0, 2400000, 0],
    ["529", "Egyéb igénybe vett szolgáltatások", "Other services", 0, 1800000, 0],
    ["541", "Bérköltség", "Wages", 0, 9600000, 0],
    ["561", "Szociális hozzájárulási adó", "Social contribution tax", 0, 1248000, 0],
    ["571", "Terv szerinti értékcsökkenési leírás", "Depreciation", 0, 1200000, 0],
    ["866", "Egyéb ráfordítások", "Other expenses", 0, 150000, 0],
    ["872", "Fizetett kamatok", "Interest paid", 0, 90000, 0],
    ["891", "Társasági adó", "Corporate income tax", 0, 300000, 0],
    ["911", "Belföldi értékesítés árbevétele", "Domestic sales revenue", 0, 0, 30000000],
    ["921", "Exportértékesítés árbevétele", "Export sales revenue", 0, 0, 3000000],
    ["966", "Egyéb bevételek", "Other income", 0, 0, 200000],
    ["973", "Kapott kamatok", "Interest received", 0, 0, 40000],
  ];
  const openSum = base.reduce((s, r) => s + r[3], 0);
  const turnDiff = base.reduce((s, r) => s + r[4] - r[5], 0);
  for (const r of base) {
    if (r[0] === "413") r[3] = -openSum;
    if (r[0] === "384") {
      if (turnDiff > 0) r[5] += turnDiff;
      else r[4] -= turnDiff;
    }
  }
  const h = en
    ? ["Account", "Name", "Opening Dr", "Opening Cr", "Turnover Dr", "Turnover Cr", "Closing Dr", "Closing Cr"]
    : ["Számlaszám", "Megnevezés", "Nyitó T", "Nyitó K", "Forgalom T", "Forgalom K", "Záró T", "Záró K"];
  return base.map(([code, hu, eng, open, td, tc]) => {
    const close = open + td - tc;
    return {
      [h[0]!]: code,
      [h[1]!]: en ? eng : hu,
      [h[2]!]: Math.max(open, 0),
      [h[3]!]: Math.max(-open, 0),
      [h[4]!]: td,
      [h[5]!]: tc,
      [h[6]!]: Math.max(close, 0),
      [h[7]!]: Math.max(-close, 0),
    };
  });
}
