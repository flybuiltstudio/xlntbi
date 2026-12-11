import { useMemo, useRef, useState } from "react";
import { Download, FileSpreadsheet, Play, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { workbookRows } from "@/lib/dashboard/workbook";
import { inferLedgerColumns, parseLedger, type LedgerColumns } from "@/lib/dashboard/ledger";
import { monthValue, type DataRow } from "@/lib/dashboard/model";
import { auditXMLRows } from "@/lib/dashboard/audit-xml";
import {
  GROUPS,
  buildStatement,
  inferGroups,
  inferJournalColumns,
  monthlyAccounts,
  monthlyStatement,
  openingDataPresent,
  type Group,
  type JournalColumns,
} from "@/lib/dashboard/statements";
import { statementsHTML } from "@/lib/dashboard/statements-html";
import { sampleStatementRows } from "@/lib/dashboard/statement-samples";

export function StatementReports({ monthly, lang }: { monthly: boolean; lang: "hu" | "en" }) {
  const en = lang === "en",
    t = (h: string, e: string) => (en ? e : h);
  const input = useRef<HTMLInputElement>(null);
  const [sheets, setSheets] = useState<Record<string, DataRow[]>>({}),
    [sheet, setSheet] = useState(""),
    [title, setTitle] = useState("");
  const [ledger, setLedger] = useState<LedgerColumns>(() => inferLedgerColumns([], []));
  const [journal, setJournal] = useState<JournalColumns>(() => inferJournalColumns([]));
  const [year, setYear] = useState(""),
    [currency, setCurrency] = useState("HUF"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, Group | "">>({}),
    [confirmed, setConfirmed] = useState(false),
    [zeroOpening, setZeroOpening] = useState(false);
  const rows = sheets[sheet] ?? [],
    headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  function choose(name: string, data: Record<string, DataRow[]>) {
    const rs = data[name] ?? [],
      hs = [...new Set(rs.flatMap((r) => Object.keys(r)))];
    setSheet(name);
    setLedger(inferLedgerColumns(hs, rs));
    const j = inferJournalColumns(hs);
    setJournal(j);
    setYear(
      [...new Set(rs.map((r) => monthValue(r[j.date]).slice(0, 4)).filter(Boolean))].sort()[0] ??
        "",
    );
    setOverrides({});
    setConfirmed(false);
    setZeroOpening(false);
  }
  async function read(file: File) {
    setBusy(true);
    setError("");
    try {
      if (file.size > 50 * 1024 * 1024)
        throw new Error(t("A fájl legfeljebb 50 MB lehet.", "The file must be at most 50 MB."));
      let data: Record<string, DataRow[]>;
      if (monthly && /\.xml$/i.test(file.name)) {
        let rs: DataRow[];
        try {
          const bytes = await file.arrayBuffer();
          const declaration = new TextDecoder().decode(bytes.slice(0, 256));
          const encoding = /encoding=["']([^"']+)["']/i.exec(declaration)?.[1] ?? "utf-8";
          rs = auditXMLRows(new TextDecoder(encoding).decode(bytes));
        } catch {
          throw new Error(
            t(
              "Az XML nem olvasható vagy nem egyértelmű. DTD-t tartalmazó XML nem támogatott.",
              "The XML is invalid or ambiguous. XML containing a DTD is not supported.",
            ),
          );
        }
        if (!rs.length)
          throw new Error(
            t(
              "Az AuditXML számlamezőit nem ismertem fel. Tölts fel kartonexportot vagy küldj anonimizált mintát.",
              "AuditXML account fields were not recognised. Upload a ledger export or provide an anonymised sample.",
            ),
          );
        data = { [file.name]: rs };
      } else {
        if (!/\.(xlsx|xls|xlsm|csv)$/i.test(file.name))
          throw new Error(
            t(
              "Excel/CSV fájlt válassz; havi riporthoz XML is használható.",
              "Choose Excel/CSV; monthly reports also accept XML.",
            ),
          );
        const XLSX = await import("xlsx");
        const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellNF: true });
        data = workbookRows(wb, XLSX);
      }
      const first = Object.keys(data).find((n) => (data[n]?.length ?? 0) > 0);
      if (!first) throw new Error(t("Nincs beolvasható adat.", "No readable data."));
      setSheets(data);
      choose(first, data);
      setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : t("A fájl nem olvasható.", "Unable to read the file."),
      );
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }
  const parsed = useMemo(() => parseLedger(rows, ledger), [rows, ledger]);
  const monthlyData = useMemo(
    () => monthlyAccounts(rows, journal, Number(year)),
    [rows, journal, year],
  );
  const accounts = monthly ? (monthlyData.periods.at(-1)?.accounts ?? []) : parsed.accounts;
  const groups = useMemo(() => ({ ...inferGroups(accounts), ...overrides }), [accounts, overrides]);
  const openingKnown = monthly
    ? monthlyData.openingPresent || zeroOpening
    : openingDataPresent(rows, ledger.openD, ledger.openC);
  const periods = monthly
    ? monthlyData.periods.map((p) => ({
        label: p.month,
        data: monthlyStatement(p, groups, openingKnown),
      }))
    : [{ label: t("Időszak", "Period"), data: buildStatement(accounts, groups, openingKnown) }];
  const missing = accounts.filter((a) => !groups[a.code]);
  const valid =
    accounts.length > 0 &&
    (monthly
      ? Boolean(
          journal.account &&
          journal.date &&
          (journal.debit || journal.credit) &&
          /^\d{4}$/.test(year) &&
          monthlyData.invalid === 0,
        )
      : Boolean(
          ledger.account && (ledger.closeD || ledger.closeC || ledger.turnD || ledger.turnC),
        ));
  const reportTitle = title || t("Pénzügyi kimutatások", "Financial statements");
  const html =
    confirmed && valid && !missing.length
      ? statementsHTML({ title: reportTitle, lang, currency, periods, monthly })
      : "";
  const field =
    "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";
  const fields: [string, string][] = monthly
    ? [
        ["account", t("Számlaszám", "Account")],
        ["name", t("Megnevezés", "Name")],
        ["date", t("Könyvelési dátum", "Posting date")],
        ["debit", t("Tartozik összeg", "Debit amount")],
        ["credit", t("Követel összeg", "Credit amount")],
        ["opening", t("Éves nyitó T / előjeles nyitó", "Annual opening Dr / signed opening")],
        ["openingCredit", t("Éves nyitó K", "Annual opening Cr")],
        ["kind", t("Tételtípus (nyitó / forgalom)", "Entry type (opening / movement)")],
      ]
    : [
        ["account", t("Számlaszám", "Account")],
        ["name", t("Megnevezés", "Name")],
        ["openD", t("Nyitó T / előjeles nyitó", "Opening Dr / signed opening")],
        ["openC", t("Nyitó K", "Opening Cr")],
        ["turnD", t("Forgalom T", "Turnover Dr")],
        ["turnC", t("Forgalom K", "Turnover Cr")],
        ["closeD", t("Záró T / előjeles záró", "Closing Dr / signed closing")],
        ["closeC", t("Záró K", "Closing Cr")],
      ];
  function save() {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportTitle.replace(/[^\p{L}\p{N}_-]/gu, "_")}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <input
        ref={input}
        type="file"
        className="hidden"
        aria-label={t("Kimutatás forrásfájlja", "Statement source file")}
        accept={monthly ? ".xlsx,.xls,.xlsm,.csv,.xml" : ".xlsx,.xls,.xlsm,.csv"}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void read(f);
        }}
      />
      <h2 className="mb-4 text-xl font-semibold">
        {monthly
          ? t(
              "Havi mérleg, eredménykimutatás és cash-flow",
              "Monthly balance sheet, income statement and cash flow",
            )
          : t(
              "Mérleg, eredménykimutatás és cash-flow",
              "Balance sheet, income statement and cash flow",
            )}
      </h2>
      {error && (
        <p role="alert" className="mb-4 text-destructive">
          {error}
        </p>
      )}
      {busy && <p role="status">{t("Fájl beolvasása…", "Reading file…")}</p>}
      {!sheet ? (
        <div
          className="flex min-h-80 flex-col items-center justify-center gap-5 border-2 border-dashed border-border bg-accent/30 px-5 py-12 text-center"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f && !busy) void read(f);
          }}
        >
          <FileSpreadsheet className="h-14 w-14 text-primary" aria-hidden="true" />
          <Button disabled={busy} onClick={() => input.current?.click()}>
            <Upload />
            {monthly
              ? t("Karton vagy AuditXML kiválasztása", "Choose ledger entries or AuditXML")
              : t("Főkönyvi kivonat kiválasztása", "Choose trial balance")}
          </Button>
          <span className="text-sm text-muted-foreground">
            {monthly ? ".xlsx · .xls · .xlsm · .csv · .xml" : ".xlsx · .xls · .xlsm · .csv"}
          </span>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              const name = t("Minta", "Sample");
              const data = { [name]: sampleStatementRows(monthly, lang) };
              setSheets(data);
              choose(name, data);
              setTitle(t("Minta Kft.", "Sample Ltd."));
              setCurrency("HUF");
              setError("");
              setConfirmed(true);
            }}
          >
            <Play aria-hidden="true" />
            {t("Kipróbálom mintaadatokkal", "Try sample data")}
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <Button disabled={busy} variant="outline" onClick={() => input.current?.click()}>
              <Upload />
              {t("Új fájl", "New file")}
            </Button>
            <Button disabled={!html} onClick={save}>
              <Download />
              {t("Önálló HTML mentése", "Save standalone HTML")}
            </Button>
          </div>
          <div className="grid gap-4 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-2 text-sm">
              {t("Riport címe", "Report title")}
              <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="space-y-2 text-sm">
              {t("Munkalap", "Worksheet")}
              <select
                className={field}
                value={sheet}
                onChange={(e) => choose(e.target.value, sheets)}
              >
                {Object.keys(sheets).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              {t("Pénznem", "Currency")}
              <select
                className={field}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                {["HUF", "EUR", "USD"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {monthly && (
              <label className="space-y-2 text-sm">
                {t("Év", "Year")}
                <input
                  className={field}
                  type="number"
                  min="1900"
                  max="9999"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setConfirmed(false);
                  }}
                />
              </label>
            )}
            {fields.map(([key, label]) => (
              <label key={key} className="space-y-2 text-sm">
                {label}
                <select
                  className={field}
                  value={
                    monthly
                      ? journal[key as keyof JournalColumns]
                      : ledger[key as keyof LedgerColumns]
                  }
                  onChange={(e) => {
                    if (monthly) setJournal((j) => ({ ...j, [key]: e.target.value }));
                    else setLedger((l) => ({ ...l, [key]: e.target.value }));
                    setConfirmed(false);
                    setOverrides({});
                  }}
                >
                  <option value="">{t("Nincs", "None")}</option>
                  {headers.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {monthly && monthlyData.invalid > 0 && (
            <p role="alert" className="my-4 text-destructive">
              {t("Hibás vagy hiányzó számlaszám / dátum:", "Invalid or missing account / date:")}{" "}
              {monthlyData.invalid}{" "}
              {t(
                "sor. Javítsd az oszlopválasztást vagy a fájlt.",
                "rows. Correct the mapping or source file.",
              )}
            </p>
          )}
          {!openingKnown && (
            <p className="my-4 text-muted-foreground">
              {t(
                "Hiányzó nyitó adatok: a cash-flow nem készíthető el; a mérleg is hiányos lehet.",
                "Opening balances are missing: cash flow is unavailable and the balance sheet may be incomplete.",
              )}
            </p>
          )}
          {monthly && journal.opening && (
            <p className="my-4 text-sm text-muted-foreground">
              {t(
                "A dátum nélküli éves nyitó sorok a kiválasztott évhez tartoznak. Nyitó egyenleget számlánként egyszer adj meg; ismételt nyitó adatok összeadódnak.",
                "Undated annual-opening rows belong to the selected year. Supply opening balances once per account; repeated openings are added together.",
              )}
            </p>
          )}
          {monthly && !monthlyData.openingPresent && (
            <label className="my-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={zeroOpening}
                onChange={(e) => {
                  setZeroOpening(e.target.checked);
                  setConfirmed(false);
                }}
              />
              {t(
                "Igazolom, hogy minden éves nyitó egyenleg nulla.",
                "I confirm that all annual opening balances are zero.",
              )}
            </label>
          )}
          <details className="my-6" open>
            <summary className="cursor-pointer font-semibold">
              {t("Számlák besorolása", "Account mapping")} ({accounts.length})
            </summary>
            <div className="mt-4 max-h-96 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left">{t("Számla", "Account")}</th>
                    <th className="text-left">{t("Besorolás", "Mapping")}</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((a) => (
                    <tr key={a.code} className="border-b border-border">
                      <td className="p-2">
                        {a.code} {a.name}
                      </td>
                      <td className="min-w-56 p-2">
                        <select
                          aria-label={`${t("Besorolás", "Mapping")} ${a.code}`}
                          className={field}
                          value={groups[a.code] ?? ""}
                          onChange={(e) => {
                            setOverrides((g) => ({ ...g, [a.code]: e.target.value as Group | "" }));
                            setConfirmed(false);
                          }}
                        >
                          <option value="">{t("Besorolás szükséges", "Mapping required")}</option>
                          {GROUPS.map(([g, h, e]) => (
                            <option key={g} value={g}>
                              {t(h, e)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          {!!missing.length && (
            <p role="alert" className="mb-4 text-destructive">
              {t("Besorolatlan számlák:", "Unmapped accounts:")}{" "}
              {missing.map((a) => a.code).join(", ")}
            </p>
          )}
          <label className="my-4 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={!valid || !!missing.length}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            {t(
              "Ellenőriztem a számlabesorolást és az oszlopokat.",
              "I have checked the account mapping and columns.",
            )}
          </label>
          <p className="mb-4 text-sm text-muted-foreground">
            {t(
              "A cash-flow egyenlegváltozás-alapú egyeztetés, nem végleges beszámolóséma. A nem pénzbeli tételeket és a besorolási eltéréseket külön ellenőrizni kell.",
              "Cash flow is a balance-change reconciliation, not a final statutory statement. Non-cash entries and mapping differences require separate review.",
            )}
          </p>
          {html && (
            <iframe
              title={reportTitle}
              sandbox="allow-scripts allow-modals"
              srcDoc={html}
              className="mt-6 h-[85vh] w-full rounded-lg border border-border"
            />
          )}
        </>
      )}
    </>
  );
}
