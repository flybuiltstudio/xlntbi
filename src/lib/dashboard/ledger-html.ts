import { reportDocument } from "./report-document";
import type { Financials, LedgerNode } from "./ledger";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c,
  );

const CSS = `*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#10231b;background:#f6f8f7;font-size:14px}
.wrap{max-width:1180px;margin:0 auto;padding:20px}h1{font-size:24px;margin:0 0 4px}h2{font-size:17px;margin:0 0 12px}.sub{color:#5b6b64;margin:0 0 18px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:18px}.kpi{background:#fff;border-bottom:3px solid #14532d;padding:14px;border-radius:6px}
.kpi p{margin:0;color:#5b6b64;font-size:13px}.kpi b{display:block;margin-top:6px;font-size:21px;word-break:break-word}.neg{color:#b42318}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}input[type=search]{flex:1;min-width:200px;height:38px;border:1px solid #cfd8d3;border-radius:6px;padding:0 10px;font:inherit}
button{height:34px;padding:0 12px;border:1px solid #cfd8d3;background:#fff;border-radius:6px;font:inherit;cursor:pointer}button.on{background:#14532d;color:#fff;border-color:#14532d}
.card{background:#fff;border-radius:8px;padding:16px;margin-bottom:16px;overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:900px}
th,td{padding:7px 8px;border-bottom:1px solid #e6ece9;text-align:right;white-space:nowrap}th{background:#eef3f0;position:sticky;top:0;font-size:12px}th:nth-child(-n+2),td:nth-child(-n+2){text-align:left}
td:nth-child(2){white-space:normal;min-width:220px}tr.d0{background:#e3eee8;font-weight:700}tr.d1{background:#f2f7f4;font-weight:600}tr.d2{font-weight:500}
.tg{display:inline-block;width:18px;border:0;background:none;height:auto;padding:0;color:#14532d;font-weight:700}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px}.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:8px 0}
.track{grid-column:1/-1;height:8px;background:#e6ece9;border-radius:4px;overflow:hidden}.track i{display:block;height:100%;background:#15803d}.track.r i{background:#b45309}
details{border-top:1px solid #e6ece9;padding:8px 0}summary{cursor:pointer;display:flex;justify-content:space-between;font-weight:600;gap:8px}
.tot{display:flex;justify-content:space-between;font-weight:700;border-top:2px solid #14532d;padding-top:8px;margin-top:8px}.foot{color:#5b6b64;font-size:12px;margin-top:16px}`;

export function shell(title: string, lang: string, body: string, script = "") {
  return reportDocument(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${CSS}</style></head><body><div class="wrap">${body}<p class="foot">XLNT BI · xlntbi.hu</p></div>${script}</body></html>`,
    lang,
  );
}

export function ledgerReportHTML(o: {
  title: string;
  lang: "hu" | "en";
  currency: string;
  nodes: LedgerNode[];
}) {
  const en = o.lang === "en";
  const t = (hu: string, e: string) => (en ? e : hu);
  const classes = [...new Set(o.nodes.filter((n) => n.depth === 0).map((n) => n.code))];
  const data = JSON.stringify(
    o.nodes.map((n) => [
      n.code,
      n.name,
      n.depth,
      n.parent,
      n.leaf ? 1 : 0,
      n.open,
      n.td,
      n.tc,
      n.close,
    ]),
  ).replace(/</g, "\\u003c");
  const labels = JSON.stringify({
    all: t("Mind", "All"),
    none: t("Nincs találat.", "No results."),
  });
  const body = `<h1>${esc(o.title)}</h1><p class="sub">${t("Főkönyvi kivonat", "Trial balance")}</p>
<div class="kpis" id="kpis"></div>
<div class="card"><div class="bar"><input type="search" id="q" placeholder="${t("Keresés számlaszámra vagy névre…", "Search account number or name…")}" aria-label="${t("Keresés", "Search")}">
<label><input type="checkbox" id="act"> ${t("Csak aktív számlák", "Active accounts only")}</label>
<button id="ex">${t("Mind kinyit", "Expand all")}</button><button id="co">${t("Mind becsuk", "Collapse all")}</button></div>
<div class="bar" id="cls"><button data-c="" class="on">${t("Mind", "All")}</button>${classes.map((c) => `<button data-c="${c}">${c}</button>`).join("")}</div>
<table><thead><tr><th>${t("Számlaszám", "Account")}</th><th>${t("Megnevezés", "Name")}</th><th>${t("Nyitó T", "Opening Dr")}</th><th>${t("Nyitó K", "Opening Cr")}</th><th>${t("Forgalom T", "Turnover Dr")}</th><th>${t("Forgalom K", "Turnover Cr")}</th><th>${t("Záró T", "Closing Dr")}</th><th>${t("Záró K", "Closing Cr")}</th></tr></thead><tbody id="tb"></tbody></table><p id="empty" hidden></p></div>`;
  const script = `<script>(function(){var N=${data},L=${labels},cur=${JSON.stringify(o.currency)},loc=${JSON.stringify(en ? "en-GB" : "hu-HU")};
var f=new Intl.NumberFormat(loc,{maximumFractionDigits:0}),fm=new Intl.NumberFormat(loc,{style:"currency",currency:cur,maximumFractionDigits:0});
var printing=false,open={},cls="",q="",act=false;N.forEach(function(n){if(n[2]===0)open[n[0]]=true});
document.addEventListener("xlnt-capture",function(){document.dispatchEvent(new CustomEvent("xlnt-state",{detail:{open:open,cls:cls,q:q,act:act}}))});
document.addEventListener("xlnt-restore",function(ev){var s=ev.detail;if(!s)return;open=s.open;cls=s.cls;q=s.q;act=s.act;document.getElementById("q").value=q;document.getElementById("act").checked=act;document.querySelectorAll("#cls button").forEach(function(b){b.classList.toggle("on",b.dataset.c===cls)});render()});
function v(x){return x?f.format(x):""}function e(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function render(){var ql=q.toLowerCase(),keep={},leaves=[];
N.forEach(function(n){if(!n[4])return;if(cls&&n[0][0]!==cls)return;if(act&&!(n[5]||n[6]||n[7]||n[8]))return;if(ql&&(n[0]+" "+n[1]).toLowerCase().indexOf(ql)<0)return;leaves.push(n);var c=n[0];keep[c]=1;for(var l=1;l<4&&l<c.length;l++)keep[c.slice(0,l)]=1});
var by={};N.forEach(function(n){by[n[0]]=n});var h="";
N.forEach(function(n){if(!keep[n[0]])return;var p=n[3],vis=true;while(p){if(!printing&&!open[p]&&!ql){vis=false;break}p=by[p]?by[p][3]:""}if(!vis)return;
var o=n[5],c=n[8];h+='<tr class="d'+n[2]+'"><td style="padding-left:'+(8+n[2]*16)+'px">'+(n[4]?'<span class="tg"></span>':'<button class="tg" data-t="'+n[0]+'" aria-label="'+n[0]+'">'+(open[n[0]]||ql?"−":"+")+'</button>')+e(n[0])+'</td><td>'+e(n[1])+'</td><td>'+v(Math.max(o,0))+'</td><td>'+v(Math.max(-o,0))+'</td><td>'+v(n[6])+'</td><td>'+v(n[7])+'</td><td>'+v(Math.max(c,0))+'</td><td>'+v(Math.max(-c,0))+'</td></tr>'});
document.getElementById("tb").innerHTML=h;var em=document.getElementById("empty");em.hidden=leaves.length>0;em.textContent=L.none;
var td=0,tc=0;leaves.forEach(function(n){td+=n[6];tc+=n[7]});
document.getElementById("kpis").innerHTML=[[${JSON.stringify(t("Aktív számlák", "Active accounts"))},String(leaves.filter(function(n){return n[5]||n[6]||n[7]||n[8]}).length)],[${JSON.stringify(t("Tartozik forgalom", "Debit turnover"))},fm.format(td)],[${JSON.stringify(t("Követel forgalom", "Credit turnover"))},fm.format(tc)],[${JSON.stringify(t("Eltérés (T − K)", "Difference (Dr − Cr)"))},fm.format(td-tc)]].map(function(k){return'<div class="kpi"><p>'+k[0]+'</p><b>'+k[1]+'</b></div>'}).join("")}
document.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;if(b.dataset.t){open[b.dataset.t]=!open[b.dataset.t];render()}
else if(b.dataset.c!==undefined){cls=b.dataset.c;document.querySelectorAll("#cls button").forEach(function(x){x.classList.toggle("on",x===b)});render()}
else if(b.id==="ex"){N.forEach(function(n){if(!n[4])open[n[0]]=true});render()}else if(b.id==="co"){open={};render()}});
document.getElementById("q").addEventListener("input",function(ev){q=ev.target.value.trim();render()});
document.getElementById("act").addEventListener("change",function(ev){act=ev.target.checked;render()});window.addEventListener("beforeprint",function(){printing=true;render()});window.addEventListener("afterprint",function(){printing=false;render()});render()})();</script>`;
  return shell(o.title, o.lang, body, script);
}

export function financeReportHTML(o: {
  title: string;
  lang: "hu" | "en";
  currency: string;
  data: Financials;
}) {
  const en = o.lang === "en";
  const t = (hu: string, e: string) => (en ? e : hu);
  const loc = en ? "en-GB" : "hu-HU";
  const m = (n: number) =>
    new Intl.NumberFormat(loc, {
      style: "currency",
      currency: o.currency,
      maximumFractionDigits: 0,
    }).format(n);
  const pct = (n: number | null) =>
    n === null
      ? "–"
      : new Intl.NumberFormat(loc, { style: "percent", maximumFractionDigits: 1 }).format(n);
  const d = o.data;
  const kpi = (label: string, value: number) =>
    `<div class="kpi"><p>${label}</p><b class="${value < 0 ? "neg" : ""}">${m(value)}</b></div>`;
  const bars = (items: [string, number][], total: number, red = false) =>
    items
      .filter(([, v]) => v !== 0)
      .map(
        ([l, v]) =>
          `<div class="row"><span>${l}</span><b>${m(v)}</b><div class="track${red ? " r" : ""}"><i style="width:${total ? Math.min(100, Math.max(0, (v / total) * 100)).toFixed(1) : 0}%"></i></div></div>`,
      )
      .join("") || `<p class="sub">${t("Nincs adat.", "No data.")}</p>`;
  const incomes: [string, number][] = [
    [t("Értékesítés nettó árbevétele", "Net sales revenue"), d.income.salesRevenue],
    [t("Egyéb bevételek", "Other income"), d.income.otherIncome],
    [t("Pénzügyi műveletek bevételei", "Financial income"), d.income.financialIncome],
    [t("Egyéb (98–99) bevételek", "Other (98–99) income"), d.income.extraIncome],
  ];
  const expenses: [string, number][] = [
    [t("Anyagjellegű ráfordítások", "Material expenses"), d.expense.material],
    [t("Személyi jellegű ráfordítások", "Personnel expenses"), d.expense.personnel],
    [t("Értékcsökkenési leírás", "Depreciation"), d.expense.depreciation],
    [t("Eladott áruk, szolgáltatások értéke", "Cost of goods and services sold"), d.expense.cogs],
    [t("Egyéb ráfordítások", "Other expenses"), d.expense.otherExpense],
    [t("Pénzügyi műveletek ráfordításai", "Financial expenses"), d.expense.financialExpense],
    [t("Egyéb (88) ráfordítások", "Other (88) expenses"), d.expense.extraExpense],
  ];
  const assets: [string, number][] = [
    [t("Befektetett eszközök", "Non-current assets"), d.assets.fixedAssets],
    [t("Készletek", "Inventories"), d.assets.inventories],
    [t("Követelések", "Receivables"), d.assets.receivables],
    [t("Pénzeszközök", "Cash and equivalents"), d.assets.cash],
    [t("Aktív időbeli elhatárolások", "Prepayments"), d.assets.prepayments],
  ];
  const liabilities: [string, number][] = [
    [t("Saját tőke (tárgyévi eredménnyel)", "Equity (incl. current result)"), d.liabilities.equity],
    [t("Céltartalékok", "Provisions"), d.liabilities.provisions],
    [t("Hosszú lejáratú kötelezettségek", "Long-term liabilities"), d.liabilities.longLiabilities],
    [t("Rövid lejáratú kötelezettségek", "Short-term liabilities"), d.liabilities.shortLiabilities],
    [t("Passzív időbeli elhatárolások", "Accruals"), d.liabilities.accruals],
  ];
  const section = (
    title: string,
    items: [string, number][],
    total: number,
    totalLabel: string,
    red = false,
  ) =>
    `<div class="card"><h2>${title}</h2>${bars(items, total, red)}<div class="tot"><span>${totalLabel}</span><span>${m(total)}</span></div></div>`;
  const ratios: [string, number | null, string][] = [
    [
      t("Nettó árrés", "Net margin"),
      d.ratios.netMargin,
      t("Adózott eredmény / nettó árbevétel", "Profit after tax / net sales"),
    ],
    [
      t("Saját tőke arány", "Equity ratio"),
      d.ratios.equityRatio,
      t("Saját tőke / eszközök", "Equity / total assets"),
    ],
    [
      t("Eladósodottság", "Debt ratio"),
      d.ratios.debtRatio,
      t("Kötelezettségek / eszközök", "Liabilities / total assets"),
    ],
    [
      t("Likviditási mutató", "Current ratio"),
      d.ratios.liquidity,
      t(
        "Forgóeszközök / rövid lejáratú kötelezettségek",
        "Current assets / short-term liabilities",
      ),
    ],
  ];
  const body = `<h1>${esc(o.title)}</h1><p class="sub">${t("Pénzügyi elemzés – eredménykimutatás és mérleg", "Financial analysis – income statement and balance sheet")}</p>
<div class="kpis">${kpi(t("Értékesítés nettó árbevétele", "Net sales revenue"), d.income.salesRevenue)}${kpi(t("Összes ráfordítás", "Total expenses"), d.expense.totalExpense)}${kpi(t("Adózás előtti eredmény", "Profit before tax"), d.profitBeforeTax)}${kpi(t("Adózott eredmény", "Profit after tax"), d.profitAfterTax)}</div>
<div class="grid2">${section(t("Bevételek", "Income"), incomes, d.income.totalIncome, t("Összes bevétel", "Total income"))}${section(t("Ráfordítások", "Expenses"), expenses, d.expense.totalExpense, t("Összes ráfordítás", "Total expenses"), true)}</div>
<div class="card"><h2>${t("Eredménylevezetés", "Profit bridge")}</h2>
<details open><summary><span>${t("Összes bevétel", "Total income")}</span><span>${m(d.income.totalIncome)}</span></summary></details>
<details><summary><span>− ${t("Összes ráfordítás", "Total expenses")}</span><span>${m(d.expense.totalExpense)}</span></summary>${bars(expenses, d.expense.totalExpense, true)}</details>
<div class="tot"><span>${t("Adózás előtti eredmény", "Profit before tax")}</span><span>${m(d.profitBeforeTax)}</span></div>
<details><summary><span>− ${t("Adófizetési kötelezettség", "Income tax")}</span><span>${m(d.expense.tax)}</span></summary></details>
<div class="tot"><span>${t("Adózott eredmény", "Profit after tax")}</span><span>${m(d.profitAfterTax)}</span></div></div>
<div class="grid2">${section(t("Eszközök", "Assets"), assets, d.assets.totalAssets, t("Eszközök összesen", "Total assets"))}${section(t("Források", "Equity and liabilities"), liabilities, d.liabilities.totalLiabilities, t("Források összesen", "Total equity and liabilities"))}</div>
<div class="card"><h2>${t("Pénzügyi mutatók", "Financial ratios")}</h2><div class="kpis">${ratios.map(([l, v, h]) => `<div class="kpi"><p>${l}</p><b>${pct(v)}</b><p>${h}</p></div>`).join("")}</div></div>`;
  return shell(o.title, o.lang, body);
}
