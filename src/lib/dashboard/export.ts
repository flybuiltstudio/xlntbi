import { reportDocument } from "./report-document";
import {
  filterRows,
  groupRows,
  monthValue,
  numberValue,
  type DataRow,
  type Mapping,
  type Filters,
} from "./model";

// Embed the same pure aggregation functions used by the application. No CDN or runtime dependency.
function reportRuntime(
  payload: {
    rows: DataRow[];
    headers: string[];
    mapping: Mapping;
    filters: Filters;
    title: string;
    currency: string;
    lang: string;
  },
  filterRows: typeof import("./model").filterRows,
  groupRows: typeof import("./model").groupRows,
  numberValue: typeof import("./model").numberValue,
) {
  let filters = payload.filters;
  let page = 0;
  let printing = false;
  let sort = { key: "", direction: 1 };
  document.addEventListener("xlnt-capture", () => {
    document.dispatchEvent(new CustomEvent("xlnt-state", { detail: { filters, page, sort } }));
  });
  document.addEventListener("xlnt-restore", (event) => {
    const state = (event as CustomEvent<{ filters: Filters; page: number; sort: typeof sort }>)
      .detail;
    if (!state) return;
    filters = state.filters;
    page = state.page;
    sort = state.sort;
    render();
  });
  const en = payload.lang === "en";
  const root = document.getElementById("report");
  if (!root) return;
  const money = (n: number) =>
    new Intl.NumberFormat(en ? "en-GB" : "hu-HU", {
      style: "currency",
      currency: payload.currency,
      maximumFractionDigits: 0,
    }).format(n);
  function element(tag: string, text = "", className = "") {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    return el;
  }
  function render() {
    if (!root) return;
    root.replaceChildren();
    root.append(element("h1", payload.title));
    const toolbar = element("div", "", "toolbar");
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = en ? "Search" : "Keresés";
    search.setAttribute("aria-label", search.placeholder);
    search.value = filters.search;
    search.onchange = () => {
      filters = { ...filters, search: search.value };
      page = 0;
      render();
    };
    const reset = element("button", en ? "Clear filters" : "Szűrők törlése");
    reset.onclick = () => {
      filters = { category: "", month: "", search: "" };
      page = 0;
      render();
    };
    toolbar.append(
      search,
      reset,
      element("span", [filters.month, filters.category].filter(Boolean).join(" · ")),
    );
    root.append(toolbar);
    const rows = filterRows(payload.rows, payload.mapping, filters);
    const total = rows.reduce((sum, r) => sum + numberValue(r[payload.mapping.value]), 0);
    const kpis = element("div", "", "kpis");
    [
      [en ? "Total" : "Összesen", money(total)],
      [en ? "Rows" : "Tételek", String(rows.length)],
      [en ? "Average" : "Átlag", money(rows.length ? total / rows.length : 0)],
      [
        en ? "Categories" : "Kategóriák",
        String(new Set(rows.map((r) => r[payload.mapping.category])).size),
      ],
    ].forEach(([label, value]) => {
      const item = element("div", "", "kpi");
      item.append(element("small", label), element("strong", value));
      kpis.append(item);
    });
    root.append(kpis);
    const charts = element("div", "", "charts");
    for (const kind of ["month", "category"] as const) {
      const section = element("section");
      section.append(
        element(
          "h2",
          kind === "month"
            ? en
              ? "Monthly trend"
              : "Havi trend"
            : en
              ? "Top 5 categories"
              : "Top 5 kategória",
        ),
      );
      const groups = groupRows(
        filterRows(payload.rows, payload.mapping, { ...filters, [kind]: "" }),
        payload.mapping,
        kind,
      );
      const shown = kind === "category" ? groups.slice(0, 5) : groups;
      const max = Math.max(1, ...shown.map(([, n]) => Math.abs(n)));
      shown.forEach(([key, value]) => {
        const button = element("button", "", "bar");
        button.setAttribute("aria-pressed", String(filters[kind] === key));
        button.append(element("span", key), element("strong", money(value)));
        const line = element("i");
        line.style.width = `${(Math.abs(value) / max) * 100}%`;
        button.append(line);
        button.onclick = () => {
          filters = { ...filters, [kind]: filters[kind] === key ? "" : key };
          page = 0;
          render();
        };
        section.append(button);
      });
      charts.append(section);
    }
    root.append(charts);
    const wrap = element("div", "", "table-wrap");
    const table = element("table");
    const head = element("tr");
    payload.headers.forEach((h) => {
      const th = element("th");
      const button = element(
        "button",
        h + (sort.key === h ? (sort.direction === 1 ? " ↑" : " ↓") : ""),
      );
      button.onclick = () => {
        sort = { key: h, direction: sort.key === h ? -sort.direction : 1 };
        page = 0;
        render();
      };
      th.append(button);
      head.append(th);
    });
    const thead = document.createElement("thead");
    thead.append(head);
    table.append(thead);
    const tbody = document.createElement("tbody");
    const sorted = !sort.key
      ? rows
      : [...rows].sort((a, b) => {
          const left = a[sort.key] ?? "",
            right = b[sort.key] ?? "";
          return (
            sort.direction *
            (typeof left === "number" && typeof right === "number"
              ? left - right
              : String(left).localeCompare(String(right), en ? "en" : "hu", { numeric: true }))
          );
        });
    (printing ? sorted : sorted.slice(page * 50, (page + 1) * 50)).forEach((row) => {
      const tr = element("tr");
      payload.headers.forEach((h) => tr.append(element("td", String(row[h] ?? ""))));
      tbody.append(tr);
    });
    table.append(tbody);
    wrap.append(table);
    root.append(wrap);
    const pagination = element("div", "", "toolbar");
    const prev = document.createElement("button");
    prev.textContent = en ? "Previous" : "Előző";
    prev.disabled = page === 0;
    prev.onclick = () => {
      page--;
      render();
    };
    const next = document.createElement("button");
    next.textContent = en ? "Next" : "Következő";
    next.disabled = (page + 1) * 50 >= rows.length;
    next.onclick = () => {
      page++;
      render();
    };
    pagination.append(
      prev,
      element("span", `${page + 1} / ${Math.max(1, Math.ceil(rows.length / 50))}`),
      next,
    );
    root.append(pagination);
  }
  window.addEventListener("beforeprint", () => {
    printing = true;
    render();
  });
  window.addEventListener("afterprint", () => {
    printing = false;
    render();
  });
  render();
}

export function buildReportHTML(payload: Parameters<typeof reportRuntime>[0], css: string): string {
  const json = JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  return reportDocument(
    `<!doctype html><html lang="${payload.lang === "en" ? "en" : "hu"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>XLNT BI – Dashboard</title><style>${css}</style></head><body><main id="report"></main><script>const numberValue = ${numberValue.toString()};\nconst monthValue = ${monthValue.toString()};\nconst filterImpl = ${filterRows.toString()};\nconst groupImpl = ${groupRows.toString()};\nconst filterRows = (rows, mapping, filters) => filterImpl(rows, mapping, filters, monthValue);\nconst groupRows = (rows, mapping, kind) => groupImpl(rows, mapping, kind, monthValue, numberValue);\n(${reportRuntime.toString()})(${json}, filterRows, groupRows, numberValue);</script></body></html>`,
    payload.lang,
  );
}
