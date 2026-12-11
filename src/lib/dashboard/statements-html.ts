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
    }).format(Math.abs(v) < 0.5 ? 0 : v);
  type Kind = "item" | "sub" | "total" | "head" | "check";
  type Row = [string, ((d: Statement) => number | null) | null, Kind?];
  const style = `<style>.st td,.st th{text-align:right;font-variant-numeric:tabular-nums}.st td:first-child,.st th:first-child{text-align:left;white-space:normal}.st td{white-space:nowrap}.st tr.item td:first-child{padding-left:28px;color:#3f4a45}.st tr.sub td{font-weight:700;border-top:1px solid #9fb3aa;background:#f3f7f5}.st tr.total td{font-weight:800;border-top:2px solid #1f4d3a;border-bottom:3px double #1f4d3a;background:#e4efe9;color:#123426}.st tr.head td{font-weight:800;text-transform:uppercase;letter-spacing:.04em;font-size:.82em;color:#1f4d3a;padding-top:16px;border-bottom:1px solid #1f4d3a;background:transparent}.st tr.check td{font-style:italic;color:#5b6862;font-size:.9em}.st tr.neg-row td{color:#b42318}@page{size:A4 landscape;margin:10mm}@media print{body{background:#fff}.bar,.sub{display:none}#income,#balance,#cash{display:block!important}#balance,#cash{break-before:page}.card{overflow:visible!important;padding:0;box-shadow:none}.st{min-width:0!important;width:100%;font-size:8pt}.st td,.st th{padding:3px 5px}.st tr{break-inside:avoid}.st thead{display:table-header-group}}</style>`;
  const table = (title: string, items: Row[]) =>
    `<section class="card"><h2>${title}</h2><table class="st"><thead><tr><th>${t("Sor", "Line")}</th>${o.periods.map((p) => `<th>${esc(p.label)}</th>`).join("")}</tr></thead><tbody>${items
      .map(([label, value, kind = "item"]) => {
        if (!value) return `<tr class="head"><td colspan="${o.periods.length + 1}">${label}</td></tr>`;
        const vals = o.periods.map((p) => value(p.data));
        const bad = kind === "check" && vals.some((v) => v !== null && Math.abs(v) > 0.01);
        return `<tr class="${kind}${bad ? " neg-row" : ""}"><td>${label}</td>${vals
          .map((v) => `<td>${v === null ? "–" : money(v)}</td>`)
          .join("")}</tr>`;
      })
      .join("")}</tbody></table></section>`;
  const income: Row[] = [
    [t("Üzemi tevékenység", "Operating activities"), null, "head"],
    [t("Értékesítés nettó árbevétele", "Net sales revenue"), (d) => d.sales],
    [t("Aktivált saját teljesítmények", "Own work capitalised"), (d) => d.ownWork],
    [t("Egyéb bevételek", "Other income"), (d) => d.otherIncome],
    [t("Anyagjellegű ráfordítások", "Material expenses"), (d) => d.material],
    [t("Személyi ráfordítások", "Personnel expenses"), (d) => d.personnel],
    [t("Értékcsökkenés", "Depreciation"), (d) => d.depreciation],
    [t("Egyéb ráfordítások", "Other expenses"), (d) => d.otherExpense],
    [t("Üzemi eredmény", "Operating profit"), (d) => d.operating, "sub"],
    [t("Pénzügyi műveletek", "Financial operations"), null, "head"],
    [t("Pénzügyi bevételek", "Financial income"), (d) => d.financialIncome],
    [t("Pénzügyi ráfordítások", "Financial expenses"), (d) => d.financialExpense],
    [t("Adózás előtti eredmény", "Profit before tax"), (d) => d.beforeTax, "sub"],
    [t("Adófizetési kötelezettség", "Income tax"), (d) => d.tax],
    [t("Adózott eredmény", "Profit after tax"), (d) => d.profit, "total"],
  ];
  const groupRows = (keys: string[]): Row[] =>
    GROUPS.filter(([g]) => keys.includes(g)).map(([g, h, e]) => [t(h, e), (d) => d.balance[g]]);
  const balance: Row[] = [
    [t("Eszközök (aktívák)", "Assets"), null, "head"],
    ...groupRows(["fixed", "inventory", "receivable", "securities", "cash", "prepayment"]),
    [t("Eszközök összesen", "Total assets"), (d) => d.totalAssets, "total"],
    [t("Források (passzívák)", "Equity and liabilities"), null, "head"],
    ...groupRows(["equity", "provision", "longDebt", "shortDebt", "accrual"]),
  ];
  balance.push(
    [
      t(
        "Források összesen (tárgyévi eredménnyel)",
        "Total equity and liabilities (including YTD profit)",
      ),
      (d) => d.totalSources,
      "total",
    ],
    [t("Mérlegeltérés", "Balance difference"), (d) => d.difference, "check"],
  );
  const cash: Row[] = [
    [t("Nyitó pénzeszköz", "Opening cash"), (d) => d.cashflow?.opening ?? null, "sub"],
    [t("Működési tevékenység", "Operating activities"), null, "head"],
    [t("Adózott eredmény", "Profit after tax"), (d) => d.cashflow?.profit ?? null],
    [t("Értékcsökkenés", "Depreciation"), (d) => d.cashflow?.depreciation ?? null],
    [t("Forgótőke-változás", "Working capital change"), (d) => d.cashflow?.workingCapital ?? null],
    [
      t("Működési cash-flow – levezetés", "Operating cash flow – reconciliation"),
      (d) => d.cashflow?.operating ?? null,
      "sub",
    ],
    [t("Befektetés és finanszírozás", "Investing and financing"), null, "head"],
    [
      t("Befektetési cash-flow – közelítés", "Investing cash flow – approximation"),
      (d) => d.cashflow?.investing ?? null,
    ],
    [
      t("Finanszírozási cash-flow – közelítés", "Financing cash flow – approximation"),
      (d) => d.cashflow?.financing ?? null,
      "sub",
    ],
    [t("Egyeztetés", "Reconciliation"), null, "head"],
    [
      t(
        "Nem besorolt / nem pénzmozgásból eredő eltérés",
        "Unclassified / non-cash reconciliation difference",
      ),
      (d) => d.cashflow?.unexplained ?? null,
      "check",
    ],
    [
      t("Pénzeszközök tényleges változása", "Actual change in cash"),
      (d) => d.cashflow?.change ?? null,
      "sub",
    ],
    [t("Záró pénzeszköz", "Closing cash"), (d) => d.cashflow?.closing ?? null, "total"],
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
  const body = `${style}<h1>${esc(o.title)}</h1><p class="sub">${monthlyNote}</p><p class="sub">${note}</p>${warnings ? `<p class="neg">${warnings}</p>` : ""}<div class="bar" role="tablist">${[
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
  const script = `<script>document.querySelectorAll('[data-panel]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-panel]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',String(on));document.getElementById(x.dataset.panel).hidden=!on;});});});function fit(){var ps=['income','balance','cash'].map(function(i){return document.getElementById(i);}),h=ps.map(function(e){return e.hidden;});ps.forEach(function(e){e.hidden=false;});document.querySelectorAll('table.st').forEach(function(t){t.style.zoom='';var w=1040,s=t.scrollWidth;if(s>w)t.style.zoom=String(w/s);});ps.forEach(function(e,i){e.hidden=h[i];});}function unfit(){document.querySelectorAll('table.st').forEach(function(t){t.style.zoom='';});}window.addEventListener('beforeprint',fit);window.addEventListener('afterprint',unfit);document.getElementById('print').addEventListener('click',function(){window.print();});</script>`;
  return shell(o.title, o.lang, body, script);
}
