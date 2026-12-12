import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, FileSpreadsheet, Maximize, Play, Printer, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Language = "hu" | "en";

export function ReportFilePicker({
  lang,
  title,
  formats,
  busy,
  onChoose,
  onRead,
  onSample,
}: {
  lang: Language;
  title: string;
  formats: string;
  busy: boolean;
  onChoose: () => void;
  onRead: (file: File) => void;
  onSample: () => void;
}) {
  const en = lang === "en";
  return (
    <div
      className="flex min-h-80 flex-col items-center justify-center gap-5 rounded-lg border-2 border-dashed border-border bg-accent/30 px-5 py-12 text-center"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file && !busy) onRead(file);
      }}
    >
      <FileSpreadsheet className="h-14 w-14 text-primary" aria-hidden="true" />
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">
        {en ? "Your data never leaves your device." : "Az adatok nem hagyják el a gépedet."}
      </p>
      <Button disabled={busy} onClick={onChoose}>
        <Upload />
        {en ? "Choose file" : "Fájl kiválasztása"}
      </Button>
      <span className="text-sm text-muted-foreground">{formats}</span>
      <Button variant="outline" disabled={busy} onClick={onSample}>
        <Play />
        {en ? "Try sample data" : "Kipróbálom mintaadatokkal"}
      </Button>
    </div>
  );
}

export function ReportWorkspace({
  lang,
  title,
  html,
  busy,
  onChoose,
  children,
}: {
  lang: Language;
  title: string;
  html: string;
  busy: boolean;
  onChoose: () => void;
  children: ReactNode;
}) {
  const en = lang === "en";
  const frame = useRef<HTMLIFrameElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const enterButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [full, setFull] = useState(false);
  const nativeFull = useRef(false);
  function print() {
    frame.current?.contentWindow?.postMessage({ type: "xlnt-report", action: "print" }, "*");
  }
  function download(savedHTML: string) {
    const url = URL.createObjectURL(new Blob([savedHTML], { type: "text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/[^\p{L}\p{N}_-]/gu, "_") || "XLNT_Dashboard"}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function save() {
    frame.current?.contentWindow?.postMessage({ type: "xlnt-report", action: "save" }, "*");
  }
  function enter() {
    setFull(true);
    const element = output.current;
    if (element?.requestFullscreen) {
      void element
        .requestFullscreen()
        .then(() => {
          nativeFull.current = true;
          const orientation = screen.orientation as ScreenOrientation & {
            lock?: (mode: string) => Promise<void>;
          };
          if (window.matchMedia("(pointer: coarse)").matches)
            void orientation.lock?.("landscape").catch(() => {});
        })
        .catch(() => {});
    }
  }
  function exit() {
    setFull(false);
    if (document.fullscreenElement === output.current)
      void document.exitFullscreen().catch(() => {});
    enterButton.current?.focus();
  }
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== "xlnt-report")
        return;
      if (event.data.action === "fullscreen") enter();
      if (event.data.action === "exit") exit();
      if (event.data.action === "saved" && typeof event.data.html === "string")
        download(event.data.html);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [title]);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "xlnt-report", action: "focus", full }, "*");
    if (!full) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") exit();
    }
    function changed() {
      if (nativeFull.current && !document.fullscreenElement) {
        nativeFull.current = false;
        exit();
      }
    }
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", changed);
    return () => {
      document.body.style.overflow = previous;
      screen.orientation?.unlock?.();
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", changed);
    };
  }, [full]);
  return (
    <>
      <div hidden={full}>
        <div
          className="mb-4 flex flex-wrap gap-2"
          aria-label={en ? "Report actions" : "Riport műveletek"}
        >
          <Button variant="outline" disabled={busy} onClick={onChoose}>
            <Upload />
            {en ? "New file" : "Új fájl"}
          </Button>
          <Button disabled={!html} onClick={save}>
            <Download />
            {en ? "Save standalone HTML" : "Önálló HTML mentése"}
          </Button>
          <Button variant="outline" disabled={!html} onClick={print}>
            <Printer />
            {en ? "Print" : "Nyomtatás"}
          </Button>
          <Button ref={enterButton} variant="outline" disabled={!html} onClick={enter}>
            <Maximize />
            {en ? "Full screen" : "Teljes képernyő"}
          </Button>
        </div>
        {children}
      </div>
      {html && (
        <div
          ref={output}
          role={full ? "dialog" : undefined}
          aria-modal={full ? true : undefined}
          aria-label={title}
          className={
            full ? "fixed inset-0 z-[2147483000] flex h-dvh w-full flex-col bg-background" : "mt-6"
          }
        >
          {full && (
            <div className="flex shrink-0 justify-end border-b border-border bg-background px-3 py-2">
              <Button ref={closeButton} variant="outline" onClick={exit}>
                <X />
                {en ? "Settings" : "Beállítások"}
              </Button>
            </div>
          )}
          <iframe
            ref={frame}
            title={title}
            srcDoc={html}
            sandbox="allow-scripts allow-modals"
            allow="fullscreen"
            className={
              full
                ? "min-h-0 w-full flex-1 border-0"
                : "h-[85vh] w-full rounded-lg border border-border"
            }
          />
        </div>
      )}
    </>
  );
}
