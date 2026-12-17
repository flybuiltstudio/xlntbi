/** Generate the bilingual, host-scoped Net Salary calculator without changing formulas. */
import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";

const dir = "src/lib/calculators/netto-ber";
const translations = JSON.parse(readFileSync(`${dir}/translations.json`, "utf8")) as Record<string, string>;
const fragments = JSON.parse(readFileSync(`${dir}/fragments-en.json`, "utf8")) as Record<string, string>;
const fragmentEntries = Object.entries(fragments).sort(([a], [b]) => b.length - a.length);
const technicalLiterals = new Set(["a", "megye", "tipp"]);
function translateText(value: string): string {
  let output = translations[value] ?? value;
  for (const [source, english] of fragmentEntries) output = output.replaceAll(source, english);
  return output;
}
const translate = (value: string) => technicalLiterals.has(value) ? value : translateText(value);

function transformCode(code: string, lang: "hu" | "en"): string {
  const source = ts.createSourceFile("calculator.js", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
  const result = ts.transform(source, [
    (context) => {
      const visit: ts.Visitor = (node) => {
        if (ts.isCallExpression(node)) {
          const expression = node.expression;
          if (
            ts.isPropertyAccessExpression(expression) &&
            ts.isPropertyAccessExpression(expression.expression) &&
            ts.isIdentifier(expression.expression.expression) &&
            expression.expression.expression.text === "document" &&
            (expression.expression.name.text === "querySelector" || expression.expression.name.text === "querySelectorAll")
          ) {
            return ts.factory.createCallExpression(
              ts.factory.createPropertyAccessExpression(ts.factory.createIdentifier("host"), expression.expression.name.text),
              undefined,
              node.arguments.map((argument) => ts.visitNode(argument, visit) as ts.Expression),
            );
          }
          if (
            ts.isPropertyAccessExpression(expression) &&
            expression.name.text === "getElementById" &&
            ts.isIdentifier(expression.expression) &&
            expression.expression.text === "document"
          ) {
            return ts.factory.createCallExpression(
              ts.factory.createIdentifier("byId"),
              undefined,
              node.arguments.map((argument) => ts.visitNode(argument, visit) as ts.Expression),
            );
          }
          if (ts.isPropertyAccessExpression(expression) && expression.name.text === "addEventListener") {
            return ts.factory.createCallExpression(ts.factory.createIdentifier("listen"), undefined, [
              ts.visitNode(expression.expression, visit) as ts.Expression,
              ...node.arguments.map((argument) => ts.visitNode(argument, visit) as ts.Expression),
            ]);
          }
          const timerName = ts.isIdentifier(expression)
            ? expression.text
            : ts.isPropertyAccessExpression(expression)
              ? expression.name.text
              : "";
          const helper = timerName === "setTimeout"
            ? "trackTimeout"
            : timerName === "setInterval"
              ? "trackInterval"
              : timerName === "requestAnimationFrame"
                ? "trackFrame"
                : "";
          if (helper) {
            return ts.factory.createCallExpression(ts.factory.createIdentifier(helper), undefined,
              node.arguments.map((argument) => ts.visitNode(argument, visit) as ts.Expression));
          }
        }
        if (ts.isNewExpression(node) && ts.isIdentifier(node.expression)) {
          const name = node.expression.text;
          if (["MutationObserver", "ResizeObserver", "IntersectionObserver"].includes(name)) {
            return ts.factory.createCallExpression(ts.factory.createIdentifier(`track${name}`), undefined,
              (node.arguments ?? []).map((argument) => ts.visitNode(argument, visit) as ts.Expression));
          }
        }
        if (
          ts.isPropertyAccessExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === "document" &&
          (node.name.text === "body" || node.name.text === "documentElement")
        ) {
          return ts.factory.createIdentifier("host");
        }
        if (lang === "en") {
          if (ts.isStringLiteral(node)) return ts.factory.createStringLiteral(translate(node.text));
          if (ts.isNoSubstitutionTemplateLiteral(node)) return ts.factory.createNoSubstitutionTemplateLiteral(translate(node.text));
          if (ts.isTemplateHead(node)) return ts.factory.createTemplateHead(translate(node.text));
          if (ts.isTemplateMiddle(node)) return ts.factory.createTemplateMiddle(translate(node.text));
          if (ts.isTemplateTail(node)) return ts.factory.createTemplateTail(translate(node.text));
        }
        return ts.visitEachChild(node, visit, context);
      };
      return (node) => ts.visitNode(node, visit) as ts.SourceFile;
    },
  ]);
  const transformed = result.transformed[0];
  if (!transformed) throw new Error("Missing transformed calculator script");
  const printed = ts.createPrinter({ removeComments: true }).printFile(transformed);
  result.dispose();
  return printed;
}

const decodeEntities = (value: string) => value
  .replaceAll("&quot;", '"')
  .replaceAll("&#39;", "'")
  .replaceAll("&apos;", "'")
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&amp;", "&");
const encodeEntities = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

function translateMarkup(markup: string): string {
  let output = markup.replace(/(^|>)([^<]+)(?=<|$)/g, (_match, before: string, raw: string) => {
    const decoded = decodeEntities(raw);
    const trimmed = decoded.trim();
    const translated = translateText(trimmed);
    if (translated === trimmed) return _match;
    if (!translated) return _match;
    const leading = decoded.match(/^\s*/)?.[0] ?? "";
    const trailing = decoded.match(/\s*$/)?.[0] ?? "";
    return before + encodeEntities(leading + translated + trailing);
  });
  output = output.replace(/\s(aria-label|placeholder|title|alt)="([^"]*)"/g, (match, name: string, raw: string) => {
    const translated = translateText(decodeEntities(raw));
    return translated ? ` ${name}="${encodeEntities(translated)}"` : match;
  });
  return output
    .replaceAll('href="/konzultacio"', 'href="/en/consultation"')
    .replaceAll('href="/adatvedelmi-tajekoztato"', 'href="/en/privacy-policy"');
}

const helpers = `
const CALC_LANG="LANG_PLACEHOLDER",DECIMAL_SEP=CALC_LANG==='en'?'.':',';
const cleanup=[];
const timeouts=new Set(),intervals=new Set(),frames=new Set(),observers=new Set();
const byId=(id)=>host.querySelector('#'+id);
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,delay,...args)=>{const id=window.setTimeout((...inner)=>{timeouts.delete(id);fn(...inner)},delay,...args);timeouts.add(id);return id;};
const trackInterval=(fn,delay,...args)=>{const id=window.setInterval(fn,delay,...args);intervals.add(id);return id;};
const trackFrame=(fn)=>{const id=window.requestAnimationFrame((time)=>{frames.delete(id);fn(time)});frames.add(id);return id;};
const trackMutationObserver=(fn)=>{const observer=new MutationObserver(fn);observers.add(observer);return observer;};
const trackResizeObserver=(fn)=>{const observer=new ResizeObserver(fn);observers.add(observer);return observer;};
const trackIntersectionObserver=(fn,options)=>{const observer=new IntersectionObserver(fn,options);observers.add(observer);return observer;};
const dispose=()=>{cleanup.splice(0).forEach(fn=>fn());timeouts.forEach(id=>clearTimeout(id));intervals.forEach(id=>clearInterval(id));frames.forEach(id=>cancelAnimationFrame(id));observers.forEach(observer=>observer.disconnect());timeouts.clear();intervals.clear();frames.clear();observers.clear();};
`;

for (const lang of ["hu", "en"] as const) {
  const parts = [
    transformCode(readFileSync(`${dir}/engine-2027.source.txt`, "utf8"), lang),
    transformCode(readFileSync(`${dir}/ui-${lang}-2027.source.txt`, "utf8"), lang),
    transformCode(readFileSync(`${dir}/theme-${lang}-2027.source.txt`, "utf8"), lang),
  ];
  const body = `${helpers.replace("LANG_PLACEHOLDER", lang)}\n${parts.join("\n")}`;
  writeFileSync(
    `${dir}/mount-${lang}-2027.js`,
    `/** Generated bilingual calculator; regenerate with scripts/build-net-salary.ts. */\nexport default function mount(host){${body}\nreturn dispose;\n}\n`,
  );
  writeFileSync(`${dir}/script-${lang}-2027.txt`, `(function(){const host=document.currentScript.parentElement;host.__xlntNetSalaryDispose=dispose;${body}\n})();`);
  writeFileSync(`${dir}/mount-${lang}-2027.d.ts`, "export default function mount(host: HTMLElement): () => void;\n");
}
const markupHu = readFileSync(`${dir}/markup-hu-2027.html`, "utf8");
writeFileSync(`${dir}/markup-en-2027.html`, translateMarkup(markupHu));
