import { afterEach, describe, expect, it, vi } from "vitest";
import { reportDocument } from "./report-document";

afterEach(() => vi.unstubAllGlobals());

function runtime() {
  const listeners = new Map<string, (event?: unknown) => void>();
  const panels = [{ hidden: false }, { hidden: true }, { hidden: true }];
  const table = { scrollWidth: 2100, style: { zoom: "" } };
  const parent = { postMessage: vi.fn() };
  const print = vi.fn();
  vi.stubGlobal("window", {
    parent,
    print,
    addEventListener: (name: string, handler: (event?: unknown) => void) =>
      listeners.set(`window:${name}`, handler),
  });
  vi.stubGlobal("location", { origin: "https://xlntbi.hu" });
  vi.stubGlobal("screen", { orientation: { unlock: vi.fn() } });
  vi.stubGlobal("document", {
    documentElement: { classList: { toggle: vi.fn(), remove: vi.fn() } },
    getElementById: () => null,
    querySelectorAll: (selector: string) => (selector === "table" ? [table] : panels),
    addEventListener: (name: string, handler: (event?: unknown) => void) =>
      listeners.set(`document:${name}`, handler),
  });
  const html = reportDocument("<html><head></head><body></body></html>", "hu");
  const script = /<script>([\s\S]*)<\/script>/.exec(html)?.[1];
  if (!script) throw new Error("Missing report runtime");
  new Function(script)();
  return { listeners, panels, table, parent, print };
}

describe("complete report printing", () => {
  it("prints all three statement panels and restores the selected tab afterwards", () => {
    const { listeners, panels } = runtime();
    listeners.get("window:beforeprint")?.();
    expect(panels.map((panel) => panel.hidden)).toEqual([false, false, false]);
    listeners.get("window:beforeprint")?.();
    listeners.get("window:afterprint")?.();
    expect(panels.map((panel) => panel.hidden)).toEqual([false, true, true]);
  });
  it("fits horizontally scrollable tables to the printable landscape width", () => {
    const { listeners, table } = runtime();
    listeners.get("window:beforeprint")?.();
    expect(Number(table.style.zoom) * table.scrollWidth).toBeCloseTo((277 * 96) / 25.4);
    listeners.get("window:afterprint")?.();
    expect(table.style.zoom).toBe("");
  });
  it("only accepts print commands from the embedding page", () => {
    const { listeners, parent, print } = runtime();
    listeners.get("window:message")?.({
      source: {},
      data: { type: "xlnt-report", action: "print" },
    });
    expect(print).not.toHaveBeenCalled();
    listeners.get("window:message")?.({
      source: parent,
      origin: "https://evil.example",
      data: { type: "xlnt-report", action: "print" },
    });
    expect(print).not.toHaveBeenCalled();
    listeners.get("window:message")?.({
      source: parent,
      origin: "https://xlntbi.hu",
      data: { type: "xlnt-report", action: "print" },
    });
    expect(print).toHaveBeenCalledOnce();
  });
  it("never hands a saved copy to a foreign embedding page", () => {
    const { listeners, parent } = runtime();
    listeners.get("window:message")?.({
      source: parent,
      origin: "https://evil.example",
      data: { type: "xlnt-report", action: "save" },
    });
    expect(parent.postMessage).not.toHaveBeenCalled();
  });
});
