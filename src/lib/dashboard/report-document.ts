// Shared browser-only controls embedded in every self-contained report.
function documentRuntime(parentOrigin: string) {
  const embedded = window.parent !== window;
  document.documentElement.classList.toggle("embedded-report", embedded);
  document.documentElement.classList.remove("report-focus");
  let state: unknown = null;
  document.addEventListener("xlnt-state", (event) => {
    state = (event as CustomEvent).detail;
  });
  const full = document.getElementById("report-fullscreen");
  function message(action: string) {
    window.parent.postMessage({ type: "xlnt-report", action }, parentOrigin || "*");
  }
  function exit() {
    document.documentElement.classList.remove("report-focus");
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    if (full) full.textContent = full.dataset["enter"] ?? "";
    screen.orientation?.unlock?.();
  }
  full?.addEventListener("click", () => {
    if (embedded) {
      message("fullscreen");
      return;
    }
    if (document.documentElement.classList.contains("report-focus")) {
      exit();
      return;
    }
    document.documentElement.classList.add("report-focus");
    full.textContent = full.dataset["exit"] ?? "";
    void document.documentElement
      .requestFullscreen?.()
      .then(() => {
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (mode: string) => Promise<void>;
        };
        if (matchMedia("(pointer: coarse)").matches)
          void orientation.lock?.("landscape").catch(() => {});
      })
      .catch(() => {});
  });
  document.getElementById("report-print")?.addEventListener("click", () => window.print());
  window.addEventListener("message", (event) => {
    // Only the page that generated this report may drive it: a foreign page
    // embedding a saved copy must not be able to request its contents.
    if (
      !embedded ||
      !parentOrigin ||
      event.origin !== parentOrigin ||
      event.source !== window.parent ||
      event.data?.type !== "xlnt-report"
    )
      return;
    if (event.data.action === "print") window.print();
    if (event.data.action === "focus")
      document.documentElement.classList.toggle("report-focus", event.data.full === true);
    if (event.data.action === "save") {
      document.dispatchEvent(new Event("xlnt-capture"));
      const json = JSON.stringify(state)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
      const restore =
        '<script>document.dispatchEvent(new CustomEvent("xlnt-restore",{detail:' +
        json +
        "}));</script>";
      // Remove previous restore scripts when a previously saved report is embedded again.
      document.querySelectorAll("script[data-report-restore]").forEach((script) => script.remove());
      const source = document.documentElement.outerHTML;
      const end = source.lastIndexOf("</body>");
      const html =
        "<!doctype html>" +
        source.slice(0, end) +
        restore.replace("<script>", "<script data-report-restore>") +
        source.slice(end);
      window.parent.postMessage({ type: "xlnt-report", action: "saved", html }, parentOrigin);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (embedded) message("exit");
      else exit();
    }
  });
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) exit();
  });
  const panels = [...document.querySelectorAll<HTMLElement>("[data-print-panel]")];
  let hidden: HTMLElement["hidden"][] = [];
  let printing = false;
  window.addEventListener("beforeprint", () => {
    if (printing) return;
    printing = true;
    hidden = panels.map((panel) => panel.hidden);
    panels.forEach((panel) => {
      panel.hidden = false;
    });
    document.querySelectorAll<HTMLTableElement>("table").forEach((table) => {
      table.style.zoom = "";
      // A4 landscape minus two 10 mm margins, expressed in CSS pixels.
      const available = (277 * 96) / 25.4;
      if (table.scrollWidth > available) table.style.zoom = String(available / table.scrollWidth);
    });
  });
  window.addEventListener("afterprint", () => {
    if (!printing) return;
    printing = false;
    panels.forEach((panel, index) => {
      panel.hidden = hidden[index] ?? panel.hidden;
    });
    document.querySelectorAll<HTMLTableElement>("table").forEach((table) => {
      table.style.zoom = "";
    });
  });
}

const PRINT_CSS = `
.report-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;padding:12px 20px}
.embedded-report .report-actions{display:none}
.report-focus .report-actions{position:sticky;top:0;z-index:5;background:var(--background,#fff)}
.report-focus .sub{display:none}.report-focus .wrap,.report-focus main{padding-top:12px}
@page{size:A4 landscape;margin:10mm}
@media print{
html,body{margin:0!important;background:var(--background,#fff)!important}
.report-actions,.toolbar,.bar:not(button),.foot{display:none!important}
main,.wrap{max-width:none!important;padding:0!important;margin:0!important}
.card,.table-wrap{overflow:visible!important;max-height:none!important;padding:0!important}
[data-print-panel]{display:block!important} [data-print-panel]~[data-print-panel]{break-before:page}
table{min-width:0!important;width:100%;font-size:8pt}th,td{padding:3px 5px!important}th{position:static!important}
tr{break-inside:avoid}thead{display:table-header-group}.kpi{break-inside:avoid}
.charts{break-inside:avoid}button.bar{break-inside:avoid;color:var(--foreground);border:0}
}`;

export function reportDocument(html: string, lang: string): string {
  const en = lang === "en";
  // Reports are generated in the browser; the generating site is the only
  // parent allowed to request a saved copy.
  const origin = typeof location !== "undefined" ? location.origin : "";
  const toolbar = `<div class="report-actions"><button id="report-print">${en ? "Print" : "Nyomtatás"}</button><button id="report-fullscreen" data-enter="${en ? "Full screen" : "Teljes képernyő"}" data-exit="${en ? "Exit full screen" : "Kilépés a teljes képernyőből"}">${en ? "Full screen" : "Teljes képernyő"}</button></div>`;
  return html
    .replace("</head>", `<style>${PRINT_CSS}</style></head>`)
    .replace("<body>", `<body>${toolbar}`)
    .replace(
      "</body>",
      `<script>(${documentRuntime.toString().replace(/<\/script/gi, "<\\/script")})(${JSON.stringify(origin).replace(/</g, "\\u003c")});</script></body>`,
    );
}
