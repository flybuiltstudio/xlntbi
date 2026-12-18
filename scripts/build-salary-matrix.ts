/** Build the scoped bilingual Salary Matrix; the workbook model and tax rules stay untouched. */
import { readFileSync, writeFileSync } from "node:fs";
import { lifecycle, scopeCss, scopeScript, translateSegments, type Dictionary } from "./lib/calculator-build";

const dir = "src/lib/calculators/ber-matrix";
const year = 2027;
const translations: { app: Dictionary; model: Dictionary } = JSON.parse(
  readFileSync(`${dir}/translations.json`, "utf8"),
);
const read = (name: string) => readFileSync(`${dir}/${name}-${year}.source.txt`, "utf8");
function must(code: string, from: string | RegExp, to: string, label: string): string {
  const next = code.replace(from, to);
  if (next === code) throw new Error(`Source anchor missing: ${label}`);
  return next;
}

let css = scopeCss(readFileSync(`${dir}/style.source.txt`, "utf8"), ".xlnt-bm", {
  main: ".bm-main",
  header: ".bm-header",
  nav: ".bm-nav",
  footer: ".bm-footer",
});
const colors: Record<string, string> = {
  "#152944": "#0f2f25", "#142945": "#0f2f25", "#f3f6fb": "transparent", "#294db5": "#047857", "#284cb5": "#047857",
  "#264db4": "#047857", "#234db8": "#047857", "#23458e": "#065f46", "#17367c": "#065f46", "#173473": "#064e3b",
  "#dfe7f5": "#d1fae5", "#83a5fd": "#34d399", "#d7e5ff": "#d1fae5", "#d8e5ff": "#d1fae5", "#dce5f9": "#d1fae5",
  "#7185b8": "#0f766e", "#dbe3ee": "#d1e7dd", "#e0e6ee": "#d9e9e0", "#ebeff4": "#e6f0ea", "#c7d3e6": "#b7d1c3",
  "#b5c5e0": "#a7c4b5", "#f8fafc": "#f8fbf9", "#f2f5fa": "#f0fdf4", "#53657c": "#4b6358", "#6a7b8f": "#5f766a",
  "#1d3e7010": "#064e3b10",
};
for (const [from, to] of Object.entries(colors)) css = css.replaceAll(from, to);
css = must(css, 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', "Inter,system-ui,sans-serif", "font");
css += `
.xlnt-bm .bm-main{padding:0;max-width:none}
.xlnt-bm .bm-footer{margin-top:8px}
@media (prefers-reduced-motion:reduce){.xlnt-bm *{animation:none!important;transition:none!important}}
@media print{@page{size:A4 portrait;margin:12mm}body:has(.xlnt-bm) header,body:has(.xlnt-bm) footer{display:none!important}}
`;
writeFileSync(`${dir}/style.css`, css);

const model = must(read("model").trim(), /^const FC_MODEL=/, "export default ", "model declaration").replace(/;$/, "");
writeFileSync(`${dir}/model-${year}.js`, model + ";\n");
writeFileSync(
  `${dir}/model-${year}.d.ts`,
  "declare const model: { values: Record<string, unknown>; ast: Record<string, unknown> };\nexport default model;\n",
);

const identity = (value: string) => value;
const engine = scopeScript(must(read("engine"), /\nif\(typeof module[^\n]*/, "", "engine export"), "engine", { text: identity });
const rules = scopeScript(must(read("rules"), /\nif\(typeof module[^\n]*/, "", "rules export"), "rules", { text: identity });

let app = read("app");
app = must(app, "if(txt!=null)e.textContent=txt;", "if(txt!=null)e.textContent=tr(txt);", "node text");
app = must(app, "$('resultLabel').textContent=String(c.get('H27')||'Nettó járandóság');", "$('resultLabel').textContent=tr(String(c.get('H27')||'Nettó járandóság'));", "result label");
app = must(app, "if(!$('notes').textContent.includes(s))", "if(!$('notes').textContent.includes(tr(s)))", "note dedupe");
app = must(app, "A 2026-os Excel javított adókedvezményei a számfejtésben jelennek meg.", "A 2026-os adókedvezmények a számfejtésben jelennek meg.", "2026 note");
app = must(app, "2027.01.01-től várhatóan 347.000", "2027.01.01-től 347.000", "final minimum wage");
app = must(
  app,
  "A kihirdetett törvények szerinti, 2026.12.01-i állapot; a 2027-es minimálbér és garantált bérminimum a kormányrendelet megjelenéséig a bérmegállapodás szerinti. Különösen",
  "Különösen",
  "final legal status note",
);
app = must(app, "Ellenőrizze a jogviszonyt", "Ellenőrizd a jogviszonyt", "error wording");
app = must(app, "'#79d7bb'", "'#6ee7b7'", "net colour");
app = must(app, "'#f8c66c'", "'#fcd34d'", "deduction colour");
app = must(app, "'#8daeff'", "'#d1d5db'", "charges colour");

for (const lang of ["hu", "en"] as const) {
  const appOut = scopeScript(app, "app", {
    text: lang === "en" ? (value) => translateSegments(value, translations.app) : identity,
  });
  const tr =
    lang === "en"
      ? `const MODEL_TEXT=${JSON.stringify(translations.model)};
const tr=(s)=>{if(typeof s!=='string')return s;const k=s.trim();if(Object.hasOwn(MODEL_TEXT,k))return MODEL_TEXT[k];const m=/\\d+(?:[.,]\\d+)?(?=%)/.exec(k);if(m){const g=k.replace(m[0],'{p}');if(Object.hasOwn(MODEL_TEXT,g))return MODEL_TEXT[g].replace('{p}',m[0]);}return s;};`
      : "const tr=(s)=>s;";
  const body = [lifecycle(), "//#part:engine", engine, "//#part:rules", rules, "//#part:app", tr, appOut].join("\n");
  if (/fairconto/i.test(body)) throw new Error("Source branding left in generated calculator");
  writeFileSync(
    `${dir}/mount-${lang}-${year}.js`,
    `import FC_MODEL from "./model-${year}.js";\nexport default function mount(host){${body}\nreturn dispose;\n}\n`,
  );
  writeFileSync(`${dir}/mount-${lang}-${year}.d.ts`, "export default function mount(host: HTMLElement): () => void;\n");
}
