/** Generate bilingual presentation without changing numeric expressions or identifiers. */
import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
const dir = "src/lib/calculators/adomatrix";
const entries = Object.entries(
  JSON.parse(readFileSync(`${dir}/translations.json`, "utf8")) as Record<string, string>,
).sort((a, b) => b[0].length - a[0].length);
const map = new Map(entries);
const re = new RegExp(
  entries.map(([key]) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"),
  "g",
);
const translate = (text: string) => text.replace(re, (value) => map.get(value) ?? value);
for (const lang of ["hu", "en"]) {
  const parts: string[] = [];
  for (const name of ["engine", "pdf", "voice", "ui"]) {
    let code = readFileSync(`${dir}/${name}-2027.source.txt`, "utf8");
    code = code.replace(
      "if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.",
      "root.",
    );
    if (name === "ui")
      code = code.replace("document.querySelectorAll('.fcam')", "host.querySelectorAll('.fcam')");
    // Voice parsing remains Hungarian internally; English phrases are normalised before parsing.
    if (lang === "en" && name === "voice") {
      const split = code.indexOf("/* ---------- Böngészős rész");
      parts.push(
        ts.transpileModule(code.slice(0, split), {
          compilerOptions: { target: ts.ScriptTarget.ES2022, removeComments: true },
        }).outputText,
      );
      parts.push(
        `const xlntDictionary=${JSON.stringify(Object.fromEntries(entries))};const xlntPattern=new RegExp(${JSON.stringify(re.source)},'g');const xlntTranslate=text=>text.replace(xlntPattern,value=>xlntDictionary[value] ?? value);`,
      );
      parts.push(readFileSync(`${dir}/voice-english.txt`, "utf8"));
      code = code.slice(split).replace("rec.lang='hu-HU'", "rec.lang='en-GB'");
    }
    const source = ts.createSourceFile(
      `${name}.js`,
      code,
      ts.ScriptTarget.ES2022,
      true,
      ts.ScriptKind.JS,
    );
    const result = ts.transform(source, [
      (context) => {
        const visit: ts.Visitor = (node) => {
          if (
            ts.isCallExpression(node) &&
            ts.isPropertyAccessExpression(node.expression) &&
            node.expression.name.text === "addEventListener"
          ) {
            return ts.factory.createCallExpression(
              ts.factory.createIdentifier("listen"),
              undefined,
              [
                node.expression.expression,
                ...node.arguments.map((argument) => ts.visitNode(argument, visit) as ts.Expression),
              ],
            );
          }
          if (
            ts.isNewExpression(node) &&
            ts.isIdentifier(node.expression) &&
            node.expression.text === "MutationObserver"
          ) {
            return ts.factory.createCallExpression(
              ts.factory.createIdentifier("trackObserver"),
              undefined,
              (node.arguments ?? []).map(
                (argument) => ts.visitNode(argument, visit) as ts.Expression,
              ),
            );
          }
          if (lang === "en") {
            if (ts.isStringLiteral(node))
              return ts.factory.createStringLiteral(translate(node.text));
            if (ts.isNoSubstitutionTemplateLiteral(node))
              return ts.factory.createNoSubstitutionTemplateLiteral(translate(node.text));
            if (ts.isTemplateHead(node)) return ts.factory.createTemplateHead(translate(node.text));
            if (ts.isTemplateMiddle(node))
              return ts.factory.createTemplateMiddle(translate(node.text));
            if (ts.isTemplateTail(node)) return ts.factory.createTemplateTail(translate(node.text));
          }
          return ts.visitEachChild(node, visit, context);
        };
        return (node) => ts.visitNode(node, visit) as ts.SourceFile;
      },
    ]);
    const transformed = result.transformed[0];
    if (!transformed) throw new Error("Missing transformed script");
    const printed = ts.createPrinter({ removeComments: true }).printFile(transformed);
    parts.push(printed);
    result.dispose();
    if (name === "engine") parts.push("const XLNTMatrixEngine=window.XLNTMatrixEngine;");
    if (name === "pdf") parts.push("const XLNTMatrixPDF=window.XLNTMatrixPDF;");
  }
  const helpers = `const cleanup=[];const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);cleanup.push(()=>target.removeEventListener(type,fn,options));};const trackObserver=(fn)=>{const observer=new MutationObserver(fn);cleanup.push(()=>observer.disconnect());return observer;};`;
  const wrapper = `(function(){${helpers}const host=document.currentScript.parentElement;host.__xlntMatrixDispose=()=>cleanup.forEach(fn=>fn());\n${parts.join("\n")}\n})();`;
  writeFileSync(`${dir}/script-${lang}-2027.txt`, wrapper);
  writeFileSync(
    `${dir}/mount-${lang}-2027.js`,
    `/** Generated bilingual calculator; regenerate with scripts/build-adomatrix.ts. */\nexport default function mount(host){${helpers}\n${parts.join("\n")}\nreturn ()=>cleanup.forEach(fn=>fn());\n}`,
  );
  writeFileSync(
    `${dir}/mount-${lang}-2027.d.ts`,
    "export default function mount(host: HTMLElement): () => void;\n",
  );
}
