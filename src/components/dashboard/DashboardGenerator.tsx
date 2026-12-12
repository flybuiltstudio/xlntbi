import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  inferMapping,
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
import { ReportFilePicker, ReportWorkspace } from "./ReportWorkspace";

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
  const rows = sheets[sheet] ?? [];
  function selectSheet(name: string, data: Record<string, DataRow[]>) {
    const selected = data[name] ?? [];
    const cols = [...new Set(selected.flatMap((r) => Object.keys(r)))];
    setSheet(name);
    setHeaders(cols);
    setMapping(inferMapping(cols, selected));
    setFilters({ category: "", month: "", search: "" });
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
  const reportTitle = title || text("Riport", "Report");
  const html = useMemo(
    () =>
      sheet
        ? buildReportHTML(
            { rows, headers, mapping, filters, title: reportTitle, currency, lang },
            reportCSS,
          )
        : "",
    [sheet, rows, headers, mapping, filters, reportTitle, currency, lang],
  );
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
        <ReportFilePicker
          lang={lang}
          title={text("Excel-táblázat kiválasztása", "Select an Excel workbook")}
          formats=".xlsx · .xls · .csv"
          busy={busy}
          onChoose={() => input.current?.click()}
          onRead={(file) => {
            void readFile(file);
          }}
          onSample={() => {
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
        />
      ) : (
        <ReportWorkspace
          lang={lang}
          title={reportTitle}
          html={html}
          busy={busy}
          onChoose={() => input.current?.click()}
        >
          <div className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4">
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
        </ReportWorkspace>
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
