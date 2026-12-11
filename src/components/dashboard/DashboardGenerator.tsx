import { useMemo, useRef, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  filterRows,
  groupRows,
  inferMapping,
  numberValue,
  sampleRows,
  type DataRow,
  type Mapping,
  type Filters,
} from "@/lib/dashboard/model";
import { buildReportHTML } from "@/lib/dashboard/export";
import { workbookRows } from "@/lib/dashboard/workbook";
import { LedgerReports } from "./LedgerReports";
import { StatementReports } from "./StatementReports";
import reportCSS from "./report.css?inline";

function SalesGenerator({ lang }: { lang: "hu" | "en" }) {
  const en = lang === "en";
  const text = (hu: string, english: string) => (en ? english : hu);
  const input = useRef<HTMLInputElement>(null);
  const [sheets, setSheets] = useState<Record<string, DataRow[]>>({});
  const [sheet, setSheet] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Mapping>({ value: "", category: "", date: "" });
  const [filters, setFilters] = useState<Filters>({ category: "", month: "", search: "" });
  const [title, setTitle] = useState("");
  const [currency, setCurrency] = useState("HUF");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState({ key: "", direction: 1 });
  const rows = sheets[sheet] ?? [];
  function selectSheet(name: string, data: Record<string, DataRow[]>) {
    const selected = data[name] ?? [];
    const cols = [...new Set(selected.flatMap((r) => Object.keys(r)))];
    setSheet(name);
    setHeaders(cols);
    setMapping(inferMapping(cols, selected));
    setFilters({ category: "", month: "", search: "" });
    setPage(0);
    setSort({ key: "", direction: 1 });
  }
  async function readFile(file: File) {
    setBusy(true);
    setError("");
    try {
      if (!/\.(xlsx|xls|csv)$/i.test(file.name))
        throw new Error(
          text("XLSX, XLS vagy CSV fájlt válassz.", "Choose an XLSX, XLS or CSV file."),
        );
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellNF: true });
      const data = workbookRows(workbook, XLSX);
      const first = workbook.SheetNames.find((name) => (data[name]?.length ?? 0) > 0);
      if (!first)
        throw new Error(
          text("A fájl nem tartalmaz táblázatos adatot.", "The file contains no tabular data."),
        );
      setSheets(data);
      selectSheet(first, data);
      setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : text("A fájl nem olvasható.", "Unable to read the file."),
      );
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  const filtered = useMemo(() => filterRows(rows, mapping, filters), [rows, mapping, filters]);
  const sorted = useMemo(
    () =>
      !sort.key
        ? filtered
        : [...filtered].sort((a, b) => {
            const left = a[sort.key] ?? "";
            const right = b[sort.key] ?? "";
            return (
              sort.direction *
              (typeof left === "number" && typeof right === "number"
                ? left - right
                : String(left).localeCompare(String(right), en ? "en" : "hu", { numeric: true }))
            );
          }),
    [filtered, sort, en],
  );
  const total = filtered.reduce((sum, r) => sum + numberValue(r[mapping.value]), 0);
  const money = (n: number) =>
    new Intl.NumberFormat(en ? "en-GB" : "hu-HU", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(n);
  const updateFilter = (key: keyof Filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(0);
  };
  function download() {
    const html = buildReportHTML(
      { rows, headers, mapping, filters, title: title || text("Riport", "Report"), currency, lang },
      reportCSS,
    );
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/[^\p{L}\p{N}_-]/gu, "_") || "XLNT_Dashboard"}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const fieldClass =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";
  return (
    <div>
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {text("Dashboard generátor", "Dashboard generator")}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {text("Excel → interaktív riport", "Excel → interactive report")}
          </p>
        </div>
        {sheet && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => input.current?.click()} disabled={busy}>
              <Upload />
              {text("Új fájl", "New file")}
            </Button>
            <Button onClick={download}>
              <Download />
              {text("Önálló HTML mentése", "Save standalone HTML")}
            </Button>
          </div>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        aria-label={text("Excel fájl", "Excel file")}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void readFile(f);
        }}
      />
      {error && (
        <p role="alert" className="mb-4 text-destructive">
          {error}
        </p>
      )}
      {busy && (
        <p role="status" className="mb-4 text-muted-foreground">
          {text("Fájl beolvasása…", "Reading file…")}
        </p>
      )}
      {!sheet ? (
        <div
          className="flex min-h-80 flex-col items-center justify-center gap-5 rounded-lg border-2 border-dashed border-border bg-accent/30 px-5 py-12 text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f && !busy) void readFile(f);
          }}
        >
          <FileSpreadsheet className="h-14 w-14 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-semibold">
            {text("Excel-táblázat kiválasztása", "Select an Excel workbook")}
          </h2>
          <Button disabled={busy} onClick={() => input.current?.click()}>
            <Upload />
            {text("Fájl kiválasztása", "Choose file")}
          </Button>
          <span className="text-sm text-muted-foreground">.xlsx · .xls · .csv</span>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              const example = sampleRows();
              const data = en
                ? {
                    Sample: example.map((r) => ({
                      Date: r["Dátum"] ?? "",
                      Partner: r["Partner"] ?? "",
                      Product: r["Termék"] ?? "",
                      Quantity: r["Mennyiség"] ?? 0,
                      Amount: r["Összeg"] ?? 0,
                    })),
                  }
                : { Minta: example };
              const name = en ? "Sample" : "Minta";
              setSheets(data);
              selectSheet(name, data);
              setTitle(text("Minta értékesítési riport", "Sample sales report"));
              setError("");
            }}
          >
            {text("Kipróbálom mintaadatokkal", "Try sample data")}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-2 text-sm font-medium">
              {text("Riport címe", "Report title")}
              <input
                className={fieldClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="space-y-2 text-sm font-medium">
              {text("Munkalap", "Worksheet")}
              <select
                className={fieldClass}
                value={sheet}
                onChange={(e) => selectSheet(e.target.value, sheets)}
              >
                {Object.keys(sheets).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium">
              {text("Pénznem", "Currency")}
              <select
                className={fieldClass}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {["HUF", "EUR", "USD"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {(["value", "category", "date"] as const).map((key) => (
              <label key={key} className="space-y-2 text-sm font-medium">
                {key === "value"
                  ? text("Érték oszlopa", "Value column")
                  : key === "category"
                    ? text("Kategória oszlopa", "Category column")
                    : text("Dátum oszlopa", "Date column")}
                <select
                  className={fieldClass}
                  value={mapping[key]}
                  onChange={(e) => {
                    setMapping((m) => ({ ...m, [key]: e.target.value }));
                    setFilters({ category: "", month: "", search: "" });
                    setPage(0);
                  }}
                >
                  <option value="">{text("Nincs", "None")}</option>
                  {headers.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="my-5 flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ category: "", month: "", search: "" });
                setPage(0);
              }}
            >
              <RotateCcw />
              {text("Szűrők törlése", "Clear filters")}
            </Button>
            <span className="break-words text-sm text-muted-foreground">
              {[filters.month, filters.category].filter(Boolean).join(" · ")}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              [text("Összesen", "Total"), money(total)],
              [text("Tételek", "Rows"), String(filtered.length)],
              [
                text("Átlagos tétel", "Average amount"),
                money(filtered.length ? total / filtered.length : 0),
              ],
              [
                text("Kategóriák", "Categories"),
                String(new Set(filtered.map((r) => r[mapping.category])).size),
              ],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 border-b-2 border-primary bg-accent/50 p-4">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 break-words text-xl font-bold text-foreground md:text-2xl">
                  {value}
                </p>
              </div>
            ))}
          </div>
          <div className="my-8 grid gap-8 md:grid-cols-2">
            {(["month", "category"] as const).map((kind) => {
              const groups = groupRows(
                filterRows(rows, mapping, { ...filters, [kind]: "" }),
                mapping,
                kind,
              );
              const shown = kind === "category" ? groups.slice(0, 5) : groups;
              const max = Math.max(1, ...shown.map(([, n]) => Math.abs(n)));
              return (
                <section key={kind} className="min-w-0">
                  <h2 className="mb-4 text-lg font-semibold">
                    {kind === "month"
                      ? text("Havi trend", "Monthly trend")
                      : text("Top 5 kategória", "Top 5 categories")}
                  </h2>
                  {!shown.length && (
                    <p className="text-sm text-muted-foreground">
                      {text("Nincs megjeleníthető adat.", "No data to display.")}
                    </p>
                  )}
                  <div className="max-h-96 space-y-2 overflow-y-auto">
                    {shown.map(([key, value]) => (
                      <Button
                        key={key}
                        variant="outline"
                        aria-pressed={filters[kind] === key}
                        onClick={() => updateFilter(kind, filters[kind] === key ? "" : key)}
                        className={`h-auto w-full flex-col items-stretch gap-2 whitespace-normal py-3 text-left ${filters[kind] === key ? "border-primary bg-accent" : ""}`}
                      >
                        <span className="flex justify-between gap-3">
                          <span className="min-w-0 break-words">{key}</span>
                          <strong className="shrink-0">{money(value)}</strong>
                        </span>
                        <progress
                          aria-label={key}
                          max={max}
                          value={Math.abs(value)}
                          className="h-2 w-full accent-primary"
                        />
                      </Button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">
                {text("Részletes tételek", "Detailed rows")}
              </h2>
              <input
                type="search"
                aria-label={text("Keresés", "Search")}
                placeholder={text("Keresés", "Search")}
                className={`${fieldClass} sm:max-w-xs`}
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-accent">
                  <tr>
                    {headers.map((h) => (
                      <th key={h} className="whitespace-nowrap p-2">
                        <Button
                          variant="ghost"
                          className="px-1"
                          onClick={() => {
                            setSort((s) => ({ key: h, direction: s.key === h ? -s.direction : 1 }));
                            setPage(0);
                          }}
                        >
                          {h}
                          {sort.key === h ? (sort.direction === 1 ? " ↑" : " ↓") : ""}
                        </Button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.slice(page * 50, (page + 1) * 50).map((row, i) => (
                    <tr key={i} className="border-b border-border">
                      {headers.map((h) => (
                        <td key={h} className="whitespace-nowrap p-3">
                          {String(row[h] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!filtered.length && (
              <p className="py-5 text-muted-foreground">{text("Nincs találat.", "No results.")}</p>
            )}
            <div className="mt-4 flex items-center justify-end gap-3">
              <Button
                size="icon"
                variant="outline"
                aria-label={text("Előző oldal", "Previous page")}
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft />
              </Button>
              <span className="text-sm">
                {page + 1} / {Math.max(1, Math.ceil(filtered.length / 50))}
              </span>
              <Button
                size="icon"
                variant="outline"
                aria-label={text("Következő oldal", "Next page")}
                disabled={(page + 1) * 50 >= filtered.length}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

type Template = "sales" | "ledger" | "finance" | "statements" | "monthly";

export function DashboardGenerator({ lang }: { lang: "hu" | "en" }) {
  const en = lang === "en";
  const [template, setTemplate] = useState<Template>("sales");
  const tabs: [Template, string][] = [
    ["sales", en ? "Sales report" : "Értékesítési riport"],
    ["ledger", en ? "Trial balance" : "Főkönyvi kivonat"],
    ["finance", en ? "Financial analysis" : "Pénzügyi elemzés"],
    ["statements", en ? "Statements from trial balance" : "Kimutatások főkönyvi kivonatból"],
    [
      "monthly",
      en
        ? "Monthly statements from ledger / AuditXML"
        : "Havi kimutatások kartonból / AuditXML-ből",
    ],
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <div
        role="tablist"
        aria-label={en ? "Report type" : "Riport típusa"}
        className="mb-6 flex flex-wrap gap-2"
      >
        {tabs.map(([key, label]) => (
          <Button
            key={key}
            role="tab"
            aria-selected={template === key}
            variant={template === key ? "default" : "outline"}
            onClick={() => setTemplate(key)}
            className="h-auto min-h-10 max-w-full whitespace-normal text-left"
          >
            {label}
          </Button>
        ))}
      </div>
      {template === "sales" ? (
        <SalesGenerator lang={lang} />
      ) : (
        <>
          <h1 className="mb-6 text-3xl font-bold text-foreground">
            {en ? "Dashboard generator" : "Dashboard generátor"}
          </h1>
          {template === "statements" || template === "monthly" ? (
            <StatementReports key={template} monthly={template === "monthly"} lang={lang} />
          ) : (
            <LedgerReports key={template} kind={template} lang={lang} />
          )}
        </>
      )}
    </main>
  );
}
