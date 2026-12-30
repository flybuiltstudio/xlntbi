import { describe, expect, it } from "vitest";
import { sanitizeEmbeddedHtml } from "./sanitize-html";

describe("sanitizeEmbeddedHtml", () => {
  it("keeps ordinary calculator markup, styles and data attributes", () => {
    const html =
      '<style>.a > .b{color:red}</style><div id="calc" class="a b" data-x="1" style="color:red"><input type="number" value="5" disabled><a href="/kapcsolat">x</a><img src="data:image/png;base64,AAAA" alt=""><p>1 < 2 &amp; 3 > 2</p><!-- note --></div>';
    expect(sanitizeEmbeddedHtml(html)).toBe(html);
  });
  it("removes event handlers written without whitespace", () => {
    const out = sanitizeEmbeddedHtml('<svg/onload=alert(1)><img src=x onerror="alert(1)"><b\nONCLICK=\'x\'>t</b>');
    expect(out).not.toMatch(/on(load|error|click)/i);
    expect(out).toContain("<svg>");
    expect(out).toContain('<img src="x">');
  });
  it("removes entity-obfuscated and whitespace-split script addresses", () => {
    for (const href of [
      "javascript:alert(1)",
      "&#106;avascript:alert(1)",
      "&#x6A;avascript&colon;alert(1)",
      "&#106avascript:alert(1)",
      "java&Tab;script:alert(1)",
      " JaVa\nScRiPt:alert(1)",
      "&#1;javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
    ]) {
      const out = sanitizeEmbeddedHtml(`<a href="${href}">x</a><a href='${href}'>y</a>`);
      expect(out, href).toBe("<a>x</a><a>y</a>");
    }
    expect(sanitizeEmbeddedHtml("<a href=&#106;avascript:alert(1)>x</a>")).toBe("<a>x</a>");
  });
  it("drops script-capable elements with their content", () => {
    expect(
      sanitizeEmbeddedHtml(
        'a<script>alert(1)</script >b<iframe src="x"></iframe>c<ScRiPt src=x>d<base href="//x">e</script>f',
      ),
    ).toBe("abcf");
    expect(sanitizeEmbeddedHtml("a<scr<script>x</script>ipt>alert(1)</script>b")).not.toMatch(/<script/i);
  });
  it("never lets a tag hide inside a comment, attribute or style block", () => {
    const cases = [
      '<!-- <a title="--><img src=x onerror=alert(1)>">',
      '<style><a title="</style><img src=x onerror=alert(1)>">',
      "<svg><style><img src=x onerror=alert(1)></style></svg>",
      '<a title="x" <img src=x onerror=alert(1)>',
      '<img src="x" onerror=alert(1)//',
      "<svg><animate attributeName=href values=javascript:alert(1) /><a>x</a></svg>",
      '<svg><use href="data:image/svg+xml,<svg id=x onload=alert(1)>#x"></use></svg>',
    ];
    for (const html of cases) {
      // Quoted attribute values are inert text: "<" and ">" are escaped in them.
      const out = sanitizeEmbeddedHtml(html).replace(/"[^"]*"/g, '""');
      expect(out, html).not.toMatch(/\son[a-z]+\s*=/i);
      expect(out, html).not.toMatch(/javascript:/i);
      expect(out, html).not.toMatch(/data:image\/svg/i);
    }
  });
});
