/** Client-safe types for the weekly scheduled catalog audit. */

export type CatalogAuditCronState = {
  /** ISO timestamp of the last scheduled run. */
  lastRunAt: string | null;
  environment: string | null;
  errorCount: number;
  warnCount: number;
  /** True when the owner notification email was sent for that run. */
  notified: boolean;
  /** Set when the run itself failed. */
  error: string | null;
  issues: string[];
  /** What the run repaired on its own (Stripe names, inactive prices, token paths). */
  fixed: string[];
};

/**
 * The owner hears about a scheduled run whenever it repaired something or
 * left anything unresolved — warnings included, never only hard errors.
 */
export function auditNeedsNotice(run: {
  errorCount: number;
  warnCount: number;
  fixedCount: number;
  stripeError?: string | null;
}): boolean {
  return (
    run.errorCount > 0 || run.warnCount > 0 || run.fixedCount > 0 || Boolean(run.stripeError)
  );
}
