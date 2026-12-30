/**
 * Isomorphic HTML hardening used wherever stored markup has to be injected
 * into a live DOM (calculator pages, admin preview, newsletter editor). It
 * runs identically on the server (SSR) and in the browser, so the rendered
 * markup never differs between the two.
 *
 * Every tag is tokenised and written back with quoted, escaped attribute
 * values, so nothing a browser could read as a tag reaches the page without
 * having passed the attribute checks — whatever context (comment, style,
 * foreign content) the browser parses it in. Layout, styling, ids, classes and
 * data attributes stay; the calculators run from a separately loaded script.
 */

const DROPPED_ELEMENTS = new Set([
  "script",
  "iframe",
  "frame",
  "frameset",
  "object",
  "embed",
  "applet",
  "portal",
  "link",
  "meta",
  "base",
  "form",
  "noscript",
]);

/** Attributes whose value the browser can load or navigate to. */
const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "xlink:href",
  "action",
  "formaction",
  "data",
  "poster",
  "background",
  "ping",
  "to",
  "from",
  "by",
  "values",
]);

const NAMED_ENTITIES: Record<string, string> = {
  colon: ":",
  tab: "\t",
  newline: "\n",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  sol: "/",
  semi: ";",
};

function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);?/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code =
        body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!Number.isFinite(code) || code > 0x10ffff) return "";
      return String.fromCodePoint(code);
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

/** True when the attribute value resolves to a script-running address. */
function isUnsafeUrl(raw: string, tag: string): boolean {
  // Browsers ignore control characters and whitespace inside the scheme.
  // eslint-disable-next-line no-control-regex
  const url = decodeEntities(raw).replace(/[\u0000-\u0020\u007f-\u00a0\u2028\u2029\ufeff]/g, "").toLowerCase();
  if (/^(?:javascript|vbscript|livescript):/.test(url)) return true;
  if (/^data:(?:text\/html|text\/xml|application\/xhtml|application\/xml)/.test(url)) return true;
  if (tag === "use" && /^data:/.test(url)) return true;
  return false;
}

const WHITESPACE = /[\t\n\f\r ]/;

type Tag = { end: number; name: string; closing: boolean; text: string };

/** Reads one tag starting at `start` ("<"); null when it never closes. */
function readTag(html: string, start: number): Tag | null {
  let i = start + 1;
  const closing = html[i] === "/";
  if (closing) i++;
  const nameStart = i;
  while (i < html.length && !WHITESPACE.test(html[i]!) && html[i] !== "/" && html[i] !== ">") i++;
  const name = html.slice(nameStart, i).toLowerCase();
  const attributes: string[] = [];
  let selfClosing = false;
  for (;;) {
    while (i < html.length && (WHITESPACE.test(html[i]!) || html[i] === "/")) {
      selfClosing = html[i] === "/";
      i++;
    }
    if (i >= html.length) return null;
    if (html[i] === ">") break;
    selfClosing = false;
    const attrStart = i;
    // A leading "=" belongs to the name, as in the HTML parsing rules.
    if (html[i] === "=") i++;
    while (
      i < html.length &&
      !WHITESPACE.test(html[i]!) &&
      html[i] !== "/" &&
      html[i] !== ">" &&
      html[i] !== "="
    )
      i++;
    const attrName = html.slice(attrStart, i);
    while (i < html.length && WHITESPACE.test(html[i]!)) i++;
    let value: string | null = null;
    if (html[i] === "=") {
      i++;
      while (i < html.length && WHITESPACE.test(html[i]!)) i++;
      const quote = html[i];
      if (quote === '"' || quote === "'") {
        const close = html.indexOf(quote, i + 1);
        if (close === -1) return null;
        value = html.slice(i + 1, close);
        i = close + 1;
      } else {
        const valueStart = i;
        while (i < html.length && !WHITESPACE.test(html[i]!) && html[i] !== ">") i++;
        value = html.slice(valueStart, i);
      }
    }
    if (closing) continue;
    const lower = attrName.toLowerCase();
    if (!/^[^\s"'<>/=`]+$/.test(attrName)) continue;
    if (lower.startsWith("on") || lower === "srcdoc") continue;
    if (value !== null && URL_ATTRIBUTES.has(lower) && isUnsafeUrl(value, name)) continue;
    // SVG animations may rewrite a link target after the page has loaded.
    if (lower === "attributename" && /href/i.test(decodeEntities(value ?? ""))) continue;
    attributes.push(
      value === null
        ? attrName
        : `${attrName}="${value.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`,
    );
  }
  const body = closing
    ? `</${name}>`
    : `<${name}${attributes.length ? ` ${attributes.join(" ")}` : ""}${selfClosing ? " /" : ""}>`;
  return { end: i + 1, name, closing, text: body };
}

/** Strips executable markup (scripts, event handlers, script-ish URLs). */
export function sanitizeEmbeddedHtml(html: string): string {
  if (!html) return "";
  let out = "";
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      out += html.slice(i);
      break;
    }
    out += html.slice(i, lt);
    const next = html[lt + 1] ?? "";
    const isTag = /[a-z]/i.test(next) || (next === "/" && /[a-z]/i.test(html[lt + 2] ?? ""));
    if (!isTag) {
      // Comments, doctype and a literal "<": their inner tags are still read.
      out += "<";
      i = lt + 1;
      continue;
    }
    // A name with a second "<" is no real element; keep reading after it.
    if (/^<\/?[^\t\n\f\r />]*</.test(html.slice(lt, lt + 200))) {
      out += "&lt;";
      i = lt + 1;
      continue;
    }
    const tag = readTag(html, lt);
    // An unterminated tag would swallow whatever follows it on the page.
    if (!tag) break;
    i = tag.end;
    if (!DROPPED_ELEMENTS.has(tag.name)) {
      out += tag.text;
      continue;
    }
    if (tag.closing) continue;
    // Drop the element together with its content when it is closed later.
    const close = new RegExp(`<\\/${tag.name}[\\t\\n\\f\\r />]`, "i").exec(html.slice(i));
    if (close) {
      const closeTag = readTag(html, i + close.index);
      if (!closeTag) break;
      i = closeTag.end;
    }
  }
  return out;
}
