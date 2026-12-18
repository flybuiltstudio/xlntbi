import { useEffect, useMemo, useRef } from "react";
import { calculatorVersion, type YearlyCalculatorKey } from "@/lib/calculators/yearly";
import { sanitizeEmbeddedHtml } from "@/lib/sanitize-html";

/** Page shell for calculators that ship server-rendered markup plus a disposable mount function. */
export function MountedCalculator({
  calculatorKey,
  year,
  title,
  subtitle,
}: {
  calculatorKey: YearlyCalculatorKey;
  year: number;
  title: string;
  subtitle: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const version = calculatorVersion(calculatorKey, year);
  const html = useMemo(() => sanitizeEmbeddedHtml(version.html), [version.html]);
  const initialMarkup = useMemo(() => ({ __html: html }), [html]);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    // Recreate the calculator DOM so a remount never stacks listeners on stale nodes.
    element.innerHTML = html;
    return version.mount?.(element);
  }, [html, version.mount]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="mb-2 text-3xl font-bold text-primary">{title}</h1>
      <p className="mb-7 text-muted-foreground">{subtitle}</p>
      <div
        key={calculatorKey}
        ref={host}
        data-calculator-year={year}
        dangerouslySetInnerHTML={initialMarkup}
      />
    </main>
  );
}
