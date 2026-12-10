import { useMemo, useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DataRow } from "@/lib/dashboard/model";
import { workbookRows } from "@/lib/dashboard/workbook";
import {
  financials,
  inferLedgerColumns,
  ledgerTree,
  parseLedger,
  sampleLedgerRows,
  type LedgerColumns,
} from "@/lib/dashboard/ledger";
import { financeReportHTML, ledgerReportHTML } from "@/lib/dashboard/ledger-html";

const EMPTY: LedgerColumns = { account: "", name: "", openD: "", openC: "", turnD: "", turnC: "", closeD: "", closeC: "" };

export function LedgerReports({ kind, lang }: { kind: "ledger" | "finance"; lang: "hu" | "en" }) {
  const en = lang === "en";
  const text = (hu: string, english: string) => (en ? english : hu);
  const input = useRef<HTMLInputElement>(null);
  const [sheets, setSheets] = useState<Record<string, DataRow[]>>({});
  const [sheet, setSheet] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [cols, setCols] = useState<LedgerColumns>(EMPTY);
  const [title, setTitle] = useState("");
  const [currency, setCurrency] = useState("HUF");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const rows = sheets[sheet] ?? [];

  function selectSheet(name: string, data: Record<string, DataRow[]>) {
    const selected = data[name] ?? [];
    const h = [...new Set(selected.flatMap((r) => Object.keys(r)))];
    setSheet(name);
    setHeaders(h);
    setCols(inferLedgerColumns(h, selected));
  }
  async function readFile(file: File) {
    setBusy(true);
    setError("");
    try {
      if (!/\.(xlsx|xls|csv)$/i.test(file.name))
        throw new Error(text("XLSX, XLS vagy CSV fájlt válassz.", "Choose an XLSX, XLS or CSV file."));
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellNF: true });
      const data = workbookRows(workbook, XLSX);
      const first = workbook.SheetNames.find((n) => (data[n]?.length ?? 0) > 0);
      if (!first) throw new Error(text("A fájl nem tartalmaz táblázatos adatot.", "The file contains no tabular data."));
      setSheets(data);
      selectSheet(first, data);
      setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (err) {
      setError(err instanceof Error ? err.message : text("A fájl nem olvasható.", "Unable to read the file."));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const parsed = useMemo(() => (cols.account ? parseLedger(rows, cols) : { accounts: [], names: {} }), [rows, cols]);
  const reportTitle = title || (kind === "ledger" ? text("Főkönyvi kivonat", "Trial balance") : text("Pénzügyi elemzés", "Financial analysis"));
  const html = useMemo(() => {
    if (!parsed.accounts.length) return "";
    return kind === "ledger"
      ? ledgerReportHTML({ title: reportTitle, lang, currency, nodes: ledgerTree(parsed.accounts, parsed.names, lang) })
      : financeReportHTML({ title: reportTitle, lang, currency, data: financials(parsed.accounts) });
  }, [parsed, kind, reportTitle, lang, currency]);

  function download() {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reportTitle.replace(/[^\p{L}\p{N}_-]/gu, "_")}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const fieldClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";
  const colLabels: [keyof LedgerColumns, string][] = [
    ["account", text("Számlaszám", "Account number")],
    ["name", text("Megnevezés", "Account name")],
    ["openD", text("Nyitó T (vagy előjeles nyitó)", "Opening Dr (or signed opening)")],
    ["openC", text("Nyitó K", "Opening Cr")],
    ["turnD", text("Forgalom T (vagy előjeles forgalom)", "Turnover Dr (or signed turnover)")],
    ["turnC", text("Forgalom K", "Turnover Cr")],
    ["closeD", text("Záró T (vagy előjeles egyenleg)", "Closing Dr (or signed balance)")],
    ["closeC", text("Záró K", "Closing Cr")],
  ];

  return (
    <>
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
      {error && <p role="alert" className="mb-4 text-destructive">{error}</p>}
      {busy && <p role="status" className="mb-4 text-muted-foreground">{text("Fájl beolvasása…", "Reading file…")}</p>}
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
          <h2 className="text-xl font-semibold">{text("Főkönyvi kivonat kiválasztása", "Select a trial balance")}</h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            {text(
              "Bármely könyvelőprogram Excel/CSV főkönyvi kivonata jó: számlaszám, megnevezés, nyitó, forgalom és záró (tartozik/követel) oszlopokkal. Az adatok nem hagyják el a gépedet.",
              "Any accounting software's Excel/CSV trial balance works: account number, name, opening, turnover and closing (debit/credit) columns. Your data never leaves your device.",
            )}
          </p>
          <Button disabled={busy} onClick={() => input.current?.click()}>
            <Upload />
            {text("Fájl kiválasztása", "Choose file")}
          </Button>
          <span className="text-sm text-muted-foreground">.xlsx · .xls · .csv</span>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              const name = text("Minta", "Sample");
              const data = { [name]: sampleLedgerRows(lang) };
              setSheets(data);
              selectSheet(name, data);
              setTitle(text("Minta Kft.", "Sample Ltd."));
              setError("");
            }}
          >
            {text("Kipróbálom mintaadatokkal", "Try sample data")}
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => input.current?.click()} disabled={busy}>
              <Upload />
              {text("Új fájl", "New file")}
            </Button>
            <Button onClick={download} disabled={!html}>
              <Download />
              {text("Önálló HTML mentése", "Save standalone HTML")}
            </Button>
          </div>
          <div className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-2 text-sm font-medium">
              {text("Riport címe", "Report title")}
              <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="space-y-2 text-sm font-medium">
              {text("Munkalap", "Worksheet")}
              <select className={fieldClass} value={sheet} onChange={(e) => selectSheet(e.target.value, sheets)}>
                {Object.keys(sheets).map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium">
              {text("Pénznem", "Currency")}
              <select className={fieldClass} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {["HUF", "EUR", "USD"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            {colLabels.map(([key, label]) => (
              <label key={key} className="space-y-2 text-sm font-medium">
                {label}
                <select className={fieldClass} value={cols[key]} onChange={(e) => setCols((c) => ({ ...c, [key]: e.target.value }))}>
                  <option value="">{text("Nincs", "None")}</option>
                  {headers.map((h) => <option key={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </div>
          {!html ? (
            <p className="py-8 text-muted-foreground">
              {text("Nem találtam számlaszámokat. Válaszd ki a számlaszám oszlopát.", "No account numbers found. Select the account number column.")}
            </p>
          ) : (
            <iframe
              title={reportTitle}
              srcDoc={html}
              sandbox="allow-scripts"
              className="mt-6 h-[85vh] w-full rounded-lg border border-border"
            />
          )}
        </>
      )}
    </>
  );
}
