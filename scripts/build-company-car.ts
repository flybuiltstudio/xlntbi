/** Build the scoped bilingual company-car tax advantage calculator; numeric expressions remain untouched. */
import { readFileSync, writeFileSync } from "node:fs";
import { lifecycle, scopeScript, translateSegments, type Dictionary } from "./lib/calculator-build";

const dir = "src/lib/calculators/cegauto";
const year = 2027;
const translations: Dictionary = JSON.parse(readFileSync(`${dir}/translations.json`, "utf8"));
// The speech parser splits Hungarian clauses on this conjunction, so it must stay untranslated there.
const { és: _conjunction, ...voiceTranslations } = translations;
void _conjunction;

const read = (name: string) => readFileSync(`${dir}/${name}-${year}.source.txt`, "utf8");
function must(code: string, from: string | RegExp, to: string, label: string): string {
  const next = code.replace(from, to);
  if (next === code) throw new Error(`Source anchor missing: ${label}`);
  return next;
}

let css = readFileSync(`${dir}/style.source.txt`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const colors: Record<string, string> = {
  "#244bb2": "#047857", "#14264c": "#0f2f25", "#54637b": "#4b6358", "#dce4f0": "#d1e7dd", "#f4f7fc": "#f0fdf4",
  "#edf2fc": "#ecfdf5", "#f7f9fc": "#f7fbf8", "#e8effc": "#d1fae5", "#e3eaf6": "#d1fae5", "#aab9d3": "#a7c4b5",
  "#f3f7ff": "#ecfdf5", "#8fb0ff": "#6ee7b7", "#3b66d6": "#059669", "#1d2a47": "#0f2f25", "#22304d": "#134e4a",
  "#17233d": "#0f2f25", "#ff6b5e": "#34d399", "#d93025": "#059669", "#b3261e": "#064e3b", "#e5392c": "#047857",
  "#ff8a7f": "#6ee7b7",
};
for (const [from, to] of Object.entries(colors)) css = css.replaceAll(from, to);
css = css
  .replaceAll("rgba(217,48,37,.35)", "rgba(4,120,87,.3)")
  .replaceAll("system-ui,sans-serif", "Inter,system-ui,sans-serif")
  // Negative amounts and warnings stay red after the brand recolouring above.
  .replace(/--red:#059669/g, "--red:#b91c1c")
  .replace(/--red:#34d399/g, "--red:#fca5a5");
css += `
.fcce .fcce-print{margin-top:16px;display:flex;justify-content:flex-end}
@media (prefers-reduced-motion:reduce){.fcce *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
@media print{@page{size:A4 portrait;margin:12mm}body:has(.fcce) header:not(.fcce-header),body:has(.fcce) footer,body:has(.fcce) [data-cookie-banner],.fcce .fcce-print,.fcce .fcce-more:not([open]){display:none!important}.fcce{max-width:none;margin:0}}
`;
writeFileSync(`${dir}/style.css`, css);

const englishInput: [string, string][] = [
  ["buyer nomination", "vevőkijelölés"], ["nominated buyer", "vevőkijelölés"], ["purchaser designation", "vevőkijelölés"],
  ["closed[- ]end", "zárt végű"], ["open[- ]end", "nyílt végű"], ["operating lease", "bérlet"],
  ["long[- ]term rental", "bérlet"], ["rental", "bérlet"], ["leasing", "lízing"], ["lease", "lízing"],
  ["cash purchase", "készpénz"], ["in cash", "készpénz"], ["cash", "készpénz"],
  ["salary", "munkabér"], ["wages", "munkabér"], ["wage", "munkabér"], ["dividends", "osztalék"], ["dividend", "osztalék"],
  ["fully electric", "elektromos"], ["electric", "elektromos"], ["kilowatts", "kilowatt"], ["horsepower", "lóerő"],
  ["residual value", "maradvány"], ["residual", "maradvány"], ["market value", "piaci érték"],
  ["at the end", "a végén"], ["end value", "végérték"], ["resale value", "eladási érték"],
  ["petrol", "üzemanyag"], ["diesel", "üzemanyag"], ["fuel", "üzemanyag"],
  ["servicing", "szerviz"], ["service", "szerviz"], ["maintenance", "karbantartás"], ["insurance", "biztosítás"],
  ["running costs", "üzemeltetés"], ["operating costs", "üzemeltetés"], ["environmental class", "osztály"], ["class", "osztály"],
  ["per cent", "százalék"], ["percent", "százalék"], ["forints", "forint"], ["huf", "forint"],
  ["one and a half", "másfél"], ["a half", "fél"], ["hundred and", "száz"],
  ["billion", "milliárd"], ["million", "millió"], ["thousand", "ezer"], ["hundred", "száz"],
  ["ninety", "kilencven"], ["eighty", "nyolcvan"], ["seventy", "hetven"], ["sixty", "hatvan"], ["fifty", "ötven"],
  ["forty", "negyven"], ["thirty", "harminc"], ["twenty", "húsz"], ["nineteen", "tizenkilenc"], ["eighteen", "tizennyolc"],
  ["seventeen", "tizenhét"], ["sixteen", "tizenhat"], ["fifteen", "tizenöt"], ["fourteen", "tizennégy"],
  ["thirteen", "tizenhárom"], ["twelve", "tizenkettő"], ["eleven", "tizenegy"], ["ten", "tíz"], ["nine", "kilenc"],
  ["eight", "nyolc"], ["seven", "hét"], ["six", "hat"], ["five", "öt"], ["four", "négy"], ["three", "három"],
  ["two", "két"], ["one", "egy"], ["months?", "hónap"], ["and", "és"], ["but", "de"], ["plus", "plusz"],
];

for (const lang of ["hu", "en"] as const) {
  const text = (dictionary: Dictionary) => (value: string) => {
    const branded = value.replace(/FairConto[^"<]*/g, "XLNT BI");
    return lang === "en" ? translateSegments(branded, dictionary) : branded;
  };
  const engine = scopeScript(read("engine"), "engine", { text: text(translations) });

  let voice = read("voice");
  voice = must(voice, /\n if\(window\.claude&&[\s\S]*?\n \}\n(?= function startDict)/, "\n", "assistant dictation block");
  const voiceOut = scopeScript(voice, "voice", { text: text(voiceTranslations), recognition: "SR" });

  let ui = read("ui");
  ui = must(ui, /const logo=root\.dataset\.logo\?[^\n]*\n/, "const logo='';\n", "logo");
  ui = must(
    ui,
    "'<header class=\"fcce-header\">'+logo+'<h2>Cégautóadó-előny kalkulátor</h2><p>Mennyivel olcsóbb az autóhasználat cégen keresztül, mint magánszemélyként?</p><p class=\"fcce-status\">",
    "'<header class=\"fcce-header\">'+logo+'<p class=\"fcce-status\">",
    "header",
  );
  ui = must(
    ui,
    "A bontás szemléltető feltevés, nem szerződéses adat.</p>';",
    "A bontás szemléltető feltevés, nem szerződéses adat.</p>'+'<div class=\"fcce-print\"><button type=\"button\" class=\"fcce-btn\" data-print>Nyomtatás / PDF</button></div>';",
    "print button",
  );
  ui = must(ui, "\nbuild();\n", "\nbuild();\nroot.querySelector('[data-print]').onclick=()=>window.print();\n", "build call");
  if (lang === "en")
    ui = must(ui, /parseFloat\(e\.value\.replace\(\/\[\\s.\]\/g,''\)\.replace\(',','\.'\)\)/, "parseFloat(e.value.replace(/[\\s\\u00a0,]/g,''))", "number parsing");
  const uiOut = scopeScript(ui, "ui", { text: text(translations) });

  const bridge =
    lang === "en"
      ? `
{const hungarianParse=scope.FCCarVoice.parse,words=${JSON.stringify(englishInput)};
const translateInput=(input)=>{let t=' '+String(input).toLowerCase()+' ';t=t.replace(/(\\d),(?=\\d{3}(?!\\d))/g,'$1').replace(/(\\d)\\.(\\d{1,2})(?!\\d)/g,'$1,$2');
for(const [en,hu] of words)t=t.replace(new RegExp('\\\\b'+en+'\\\\b','g'),hu);
return t.replace(/(\\S+)[- ]years?\\b/g,'$1 évre');};
scope.FCCarVoice.parse=(input)=>hungarianParse(translateInput(input));scope.FCCarVoice.translateInput=translateInput;}
`
      : "";
  const body = [
    lifecycle(),
    "//#part:engine",
    engine,
    "//#part:voice",
    voiceOut,
    bridge,
    "//#part:ui",
    uiOut,
  ].join("\n");
  if (/fairconto|claude/i.test(body)) throw new Error("Source branding left in generated calculator");
  writeFileSync(`${dir}/mount-${lang}-${year}.js`, `export default function mount(host){${body}\nreturn dispose;\n}\n`);
  writeFileSync(`${dir}/mount-${lang}-${year}.d.ts`, "export default function mount(host: HTMLElement): () => void;\n");
}
