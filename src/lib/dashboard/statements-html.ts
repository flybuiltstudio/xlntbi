import { shell } from "./ledger-html";
import { GROUPS, type Statement } from "./statements";
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );
export function statementsHTML(o: {
  title: string;
  lang: "hu" | "en";
  currency: string;
  periods: { label: string; data: Statement }[];
  monthly: boolean;
}) {
  const en = o.lang === "en",
    t = (h: string, e: string) => (en ? e : h);
  const money = (v: number) =>
    new Intl.NumberFormat(en ? "en-GB" : "hu-HU", {
      style: "currency",
      currency: o.currency,
      maximumFractionDigits: 0,
    }).format(v);
  const table = (title: string, items: [string, (d: Statement) => number | null][]) =>
    `<section class="card"><h2>${title}</h2><table><thead><tr><th>${t("Sor", "Line")}</th>${o.periods.map((p) => `<th>${esc(p.label)}</th>`).join("")}</tr></thead><tbody>${items
      .map(
        ([label, value]) =>
          `<tr><td>${label}</td>${o.periods
            .map((p) => {
              const v = value(p.data);
              return `<td>${v === null ? "–" : money(v)}</td>`;
            })
            .join("")}</tr>`,
      )
      .join("")}</tbody></table></section>`;
  const income: [string, (d: Statement) => number][] = [
    [t("Értékesítés nettó árbevétele", "Net sales revenue"), (d) => d.sales],
    [t("Aktivált saját teljesítmények", "Own work capitalised"), (d) => d.ownWork],
    [t("Egyéb bevételek", "Other income"), (d) => d.otherIncome],
    [t("Anyagjellegű ráfordítások", "Material expenses"), (d) => d.material],
    [t("Személyi ráfordítások", "Personnel expenses"), (d) => d.personnel],
    [t("Értékcsökkenés", "Depreciation"), (d) => d.depreciation],
    [t("Egyéb ráfordítások", "Other expenses"), (d) => d.otherExpense],
    [t("Üzemi eredmény", "Operating profit"), (d) => d.operating],
    [t("Pénzügyi bevételek", "Financial income"), (d) => d.financialIncome],
    [t("Pénzügyi ráfordítások", "Financial expenses"), (d) => d.financialExpense],
    [t("Adózás előtti eredmény", "Profit before tax"), (d) => d.beforeTax],
    [t("Adófizetési kötelezettség", "Income tax"), (d) => d.tax],
    [t("Adózott eredmény", "Profit after tax"), (d) => d.profit],
  ];
  const balance: [string, (d: Statement) => number][] = GROUPS.filter(([g]) =>
    [
      "fixed",
      "inventory",
      "receivable",
      "securities",
      "cash",
      "prepayment",
      "equity",
      "provision",
      "longDebt",
      "shortDebt",
      "accrual",
    ].includes(g),
  ).map(([g, h, e]) => [t(h, e), (d) => d.balance[g]]);
  balance.push(
    [t("Eszközök összesen", "Total assets"), (d) => d.totalAssets],
    [
      t(
        "Források összesen (tárgyévi eredménnyel)",
        "Total equity and liabilities (including YTD profit)",
      ),
      (d) => d.totalSources,
    ],
    [t("Mérlegeltérés", "Balance difference"), (d) => d.difference],
  );
  const cash: [string, (d: Statement) => number | null][] = [
    [t("Nyitó pénzeszköz", "Opening cash"), (d) => d.cashflow?.opening ?? null],
    [t("Adózott eredmény", "Profit after tax"), (d) => d.cashflow?.profit ?? null],
    [t("Értékcsökkenés", "Depreciation"), (d) => d.cashflow?.depreciation ?? null],
    [t("Forgótőke-változás", "Working capital change"), (d) => d.cashflow?.workingCapital ?? null],
    [
      t("Működési cash-flow – levezetés", "Operating cash flow – reconciliation"),
      (d) => d.cashflow?.operating ?? null,
    ],
    [
      t("Befektetési cash-flow – közelítés", "Investing cash flow – approximation"),
      (d) => d.cashflow?.investing ?? null,
    ],
    [
      t("Finanszírozási cash-flow – közelítés", "Financing cash flow – approximation"),
      (d) => d.cashflow?.financing ?? null,
    ],
    [
      t(
        "Nem besorolt / nem pénzmozgásból eredő eltérés",
        "Unclassified / non-cash reconciliation difference",
      ),
      (d) => d.cashflow?.unexplained ?? null,
    ],
    [
      t("Pénzeszközök tényleges változása", "Actual change in cash"),
      (d) => d.cashflow?.change ?? null,
    ],
    [t("Záró pénzeszköz", "Closing cash"), (d) => d.cashflow?.closing ?? null],
  ];
  const note = t(
    "A kimutatások a jóváhagyott számlabesorolásból készülnek, nem helyettesítik az éves beszámolót. A cash-flow közvetett, egyenlegváltozás-alapú levezetés: az eszközértékesítés, átértékelés, nem pénzbeli tételek, osztalék és egyéb korrekciók külön egyeztetést igényelnek. A nem besorolt eltérés nincs mesterségesen a működési cash-flow-ba rejtve. Nyitó adatok nélkül a cash-flow nem állítható elő.",
    "Statements use the confirmed account mapping and do not replace statutory annual accounts. Cash flow is an indirect balance-change reconciliation: asset disposals, revaluations, non-cash entries, dividends and other adjustments require separate reconciliation. Unclassified differences are not silently included in operating cash flow. Opening balances are required for cash flow.",
  );
  const monthlyNote = o.monthly
    ? t(
        "A mérleg hó végi, az eredménykimutatás és cash-flow havi (nem halmozott). A mérleg forrásoldala az év elejétől felhalmozott eredményt tartalmazza.",
        "Balance sheets are month-end; income statements and cash flows are monthly, not cumulative. Equity includes year-to-date profit.",
      )
    : "";
  const warnings = o.periods.some((p) => Math.abs(p.data.difference) > 0.01)
    ? t(
        "A mérleg nem egyezik: ellenőrizd a forrásadatokat és a besorolást.",
        "The balance sheet does not reconcile: check source data and mapping.",
      )
    : "";
  const body = `<h1>${esc(o.title)}</h1><p class="sub">${monthlyNote}</p><p class="sub">${note}</p>${warnings ? `<p class="neg">${warnings}</p>` : ""}<div class="bar" role="tablist">${[
    ["income", t("Eredménykimutatás", "Income statement")],
    ["balance", t("Mérleg", "Balance sheet")],
    ["cash", t("Cash-flow", "Cash flow")],
  ]
    .map(
      ([key, label], i) =>
        `<button role="tab" data-panel="${key}" aria-selected="${i === 0}" class="${i === 0 ? "on" : ""}">${label}</button>`,
    )
    .join(
      "",
    )}<button id="print">${t("Nyomtatás", "Print")}</button></div><div id="income">${table(t("Eredménykimutatás", "Income statement"), income)}</div><div id="balance" hidden>${table(t("Mérleg", "Balance sheet"), balance)}</div><div id="cash" hidden>${table(t("Cash-flow egyeztetés", "Cash flow reconciliation"), cash)}</div>`;
  const script = `<script>document.querySelectorAll('[data-panel]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-panel]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',String(on));document.getElementById(x.dataset.panel).hidden=!on;});});});document.getElementById('print').addEventListener('click',function(){window.print();});</script>`;
  return shell(o.title, o.lang, body, script);
}
