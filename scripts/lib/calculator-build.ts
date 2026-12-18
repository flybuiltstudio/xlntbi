/** Shared helpers for the scoped, bilingual calculator generators. Numeric expressions are never rewritten. */
import ts from "typescript";

export type Dictionary = Record<string, string>;

const TEXT_ATTRIBUTES = /((?:aria-label|placeholder|alt|title)=")([^"]*)(")/g;

/** Translates the visible text and labelled attributes of one literal, leaving markup and unknown text untouched. */
export function translateSegments(value: string, dictionary: Dictionary): string {
  const core = (text: string): string => {
    const trimmed = text.trim();
    if (!trimmed) return text;
    if (!Object.hasOwn(dictionary, trimmed)) {
      // A literal may start or end inside a tag: translate the text beside the partial tag.
      const close = text.lastIndexOf(">");
      if (close >= 0 && !text.slice(0, close).includes("<"))
        return text.slice(0, close + 1) + core(text.slice(close + 1));
      const open = text.indexOf("<");
      if (open > 0) return core(text.slice(0, open)) + text.slice(open);
      return text;
    }
    const start = text.indexOf(trimmed);
    return text.slice(0, start) + dictionary[trimmed] + text.slice(start + trimmed.length);
  };
  const attributes = (part: string): string =>
    part.replace(TEXT_ATTRIBUTES, (_m, a: string, b: string, c: string) => a + core(b) + c);
  return value
    .split(/(<[^>]*>)/)
    .map((part) => {
      const withAttributes = attributes(part);
      const isTag = part.startsWith("<") && part.endsWith(">");
      return isTag || withAttributes !== part ? withAttributes : core(part);
    })
    .join("");
}

export type TransformOptions = {
  /** Applied to every string literal and template chunk. */
  text: (value: string) => string;
  /** Speech-recognition constructor identifier to track, when the source uses one. */
  recognition?: string;
};

/**
 * Rewrites a standalone browser script so it runs inside one host element:
 * document lookups are scoped, global listeners and timers are disposable.
 */
export function scopeScript(code: string, name: string, options: TransformOptions): string {
  const source = ts.createSourceFile(`${name}.js`, code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
  const f = ts.factory;
  const result = ts.transform(source, [
    (context) => {
      const visit: ts.Visitor = (node) => {
        const args = (list: ts.NodeArray<ts.Expression>) =>
          list.map((a) => ts.visitNode(a, visit) as ts.Expression);
        if (ts.isCallExpression(node)) {
          const x = node.expression;
          if (ts.isPropertyAccessExpression(x) && ts.isIdentifier(x.expression) && x.expression.text === "document") {
            if (x.name.text === "getElementById")
              return f.createCallExpression(f.createIdentifier("byId"), undefined, args(node.arguments));
            if (x.name.text === "querySelector" || x.name.text === "querySelectorAll")
              return f.createCallExpression(
                f.createPropertyAccessExpression(f.createIdentifier("host"), x.name.text),
                undefined,
                args(node.arguments),
              );
          }
          if (ts.isPropertyAccessExpression(x) && x.name.text === "addEventListener")
            return f.createCallExpression(f.createIdentifier("listen"), undefined, [
              ts.visitNode(x.expression, visit) as ts.Expression,
              ...args(node.arguments),
            ]);
          if (ts.isIdentifier(x) && x.text === "setTimeout")
            return f.createCallExpression(f.createIdentifier("trackTimeout"), undefined, args(node.arguments));
        }
        if (
          options.recognition &&
          ts.isNewExpression(node) &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === options.recognition
        )
          return f.createCallExpression(f.createIdentifier("trackRecognition"), undefined, [node.expression]);
        if (ts.isStringLiteral(node)) return f.createStringLiteral(options.text(node.text));
        if (ts.isNoSubstitutionTemplateLiteral(node))
          return f.createNoSubstitutionTemplateLiteral(options.text(node.text));
        if (ts.isTemplateExpression(node))
          return f.createTemplateExpression(
            f.createTemplateHead(options.text(node.head.text)),
            node.templateSpans.map((span) =>
              f.createTemplateSpan(
                ts.visitNode(span.expression, visit) as ts.Expression,
                ts.isTemplateMiddle(span.literal)
                  ? f.createTemplateMiddle(options.text(span.literal.text))
                  : f.createTemplateTail(options.text(span.literal.text)),
              ),
            ),
          );
        return ts.visitEachChild(node, visit, context);
      };
      return (n) => ts.visitNode(n, visit) as ts.SourceFile;
    },
  ]);
  const transformed = result.transformed[0];
  if (!transformed) throw new Error(`Transform failed for ${name}`);
  const output = ts.createPrinter({ removeComments: true }).printFile(transformed);
  result.dispose();
  return output;
}

/** Lifecycle helpers every generated mount starts with; `scopeNames` become window-scoped locals. */
export function lifecycle(scopeNames: Record<string, unknown> = {}): string {
  return `
const cleanup=[],timers=new Set(),recognitions=new Set();let disposed=false;
const byId=(id)=>host.querySelector('#'+CSS.escape(String(id)));
const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);if(!(target instanceof Node)||target===document)cleanup.push(()=>target.removeEventListener(type,fn,options));};
const trackTimeout=(fn,ms,...args)=>{const id=globalThis.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args)},ms);timers.add(id);return id;};
const trackRecognition=(SR)=>{const r=new SR();recognitions.add(r);return r;};
const scope=${JSON.stringify(scopeNames)};
const window=new Proxy(globalThis.window,{get(t,k){if(k in scope)return scope[k];const v=Reflect.get(t,k,t);return typeof v==='function'?v.bind(t):v},set(t,k,v){scope[k]=v;return true}});
const dispose=()=>{disposed=true;cleanup.splice(0).forEach(fn=>fn());timers.forEach(id=>clearTimeout(id));recognitions.forEach(r=>{r.onend=null;r.onresult=null;r.onerror=null;try{r.abort()}catch{}});};
`;
}

/** Prefixes every selector of a flat stylesheet (with @media blocks) with a scope class. */
export function scopeCss(css: string, scope: string, rename: Record<string, string> = {}): string {
  let out = "";
  let depth = 0;
  let buffer = "";
  const selector = (raw: string): string =>
    raw
      .split(",")
      .map((item) => {
        let s = item.trim();
        if (!s) return s;
        for (const [from, to] of Object.entries(rename))
          s = s.replace(new RegExp(`(^|[\\s>+~])${from}(?=$|[\\s>+~:.\\[#])`, "g"), `$1${to}`);
        if (s === ":root" || s === "body" || s === "html") return scope;
        return `${scope} ${s}`;
      })
      .join(",");
  let inAtRule = false;
  for (const ch of css) {
    if (ch === "{") {
      const head = buffer.trim();
      if (head.startsWith("@")) {
        out += head + "{";
        inAtRule = true;
      } else {
        out += selector(head) + "{";
        depth++;
      }
      buffer = "";
    } else if (ch === "}") {
      if (depth > 0) {
        out += buffer + "}";
        depth--;
      } else {
        out += buffer + "}";
        inAtRule = false;
      }
      buffer = "";
    } else buffer += ch;
  }
  void inAtRule;
  return out + buffer;
}
