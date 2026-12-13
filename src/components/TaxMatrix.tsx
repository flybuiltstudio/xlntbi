import { useEffect, useMemo, useRef } from "react";
import { calculatorVersion } from "@/lib/calculators/yearly";
import { sanitizeEmbeddedHtml } from "@/lib/sanitize-html";

/** Original standalone engine, with lifecycle cleanup scoped to this calculator. */
export function TaxMatrix({ lang, year }: { lang: "hu" | "en"; year: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const markupRef = useRef<HTMLDivElement>(null);
  const version = calculatorVersion(lang === "hu" ? "adomatrix" : "tax-matrix", year);
  const html = useMemo(() => sanitizeEmbeddedHtml(version.html), [version.html]);
  const initialMarkup = useMemo(() => ({ __html: html }), [html]);
  useEffect(() => {
    const host = ref.current,
      markup = markupRef.current;
    if (!host || !markup) return;
    // Recreate only the calculator DOM to avoid duplicate listeners in Strict Mode.
    markup.innerHTML = html;
    return version.mount?.(host);
  }, [html, version.mount]);
  return (
    <div ref={ref} className="xlnt-adomatrix">
      <div ref={markupRef} dangerouslySetInnerHTML={initialMarkup} />
    </div>
  );
}
