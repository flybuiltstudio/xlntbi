import { useEffect, useMemo, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { calculatorVersion } from "@/lib/calculators/yearly";
import { sanitizeEmbeddedHtml } from "@/lib/sanitize-html";

/** Original standalone engine, isolated to this calculator's DOM and lifecycle. */
export function NetSalary({ lang, year }: { lang: "hu" | "en"; year: number }) {
  const navigationKey = useRouterState({ select: (state) => state.location.state.__TSR_key });
  const ref = useRef<HTMLDivElement>(null);
  const markupRef = useRef<HTMLDivElement>(null);
  const version = calculatorVersion(lang === "hu" ? "netto-ber" : "net-salary", year);
  const html = useMemo(() => sanitizeEmbeddedHtml(version.html), [version.html]);
  const initialMarkup = useMemo(() => ({ __html: html }), [html]);

  useEffect(() => {
    const host = ref.current;
    const markup = markupRef.current;
    if (!host || !markup) return;
    markup.innerHTML = html;
    return version.mount?.(host);
  }, [html, version.mount]);

  return (
    <div ref={ref} className="xlnt-net-salary th" data-calculator-year={year}>
      <div key={navigationKey} ref={markupRef} dangerouslySetInnerHTML={initialMarkup} />
    </div>
  );
}
