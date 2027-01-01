import { z } from "zod";

const totalsSchema = z.array(z.object({
  product_slug: z.string(),
  product_name: z.string(),
  views: z.number().int().nonnegative(),
  orders_count: z.number().int().nonnegative(),
  paid_count: z.number().int().nonnegative(),
  revenue: z.number().int(),
}));

type Totals = z.infer<typeof totalsSchema>;
type Snapshot = Totals[number] & { year: number; month: number; closed_at: string };
type Failure = { message: string };

export type MonthlyClosePorts = {
  read: (year: number, month: number) => Promise<{ data: unknown; error: Failure | null }>;
  save: (rows: Snapshot[]) => Promise<{ error: Failure | null }>;
  report: (input: {
    title: string; summary: string; rows: Array<[string, string]>; issues: string[]; key: string;
  }) => Promise<void>;
};

/** Only a fully read and persisted period may be reported as closed. */
export async function closeMonthlyStats(ports: MonthlyClosePorts, now = new Date()) {
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const year = target.getUTCFullYear();
  const month = target.getUTCMonth() + 1;
  const period = `${year}. ${String(month).padStart(2, "0")}.`;
  let products = 0;
  let views = 0;
  let failure: string | null = null;
  try {
    const result = await ports.read(year, month);
    if (result.error) throw new Error(`Havi adatok lekérése: ${result.error.message}`);
    // Null/malformed responses are failures, never an empty month.
    const totals = totalsSchema.parse(result.data);
    const rows = totals.map(row => ({ ...row, year, month, closed_at: now.toISOString() }));
    if (rows.length > 0) {
      const saved = await ports.save(rows);
      if (saved.error) throw new Error(`Havi adatok mentése: ${saved.error.message}`);
    }
    products = rows.length;
    views = rows.reduce((sum, row) => sum + row.views, 0);
  } catch (error) {
    failure = error instanceof Error ? error.message : "Ismeretlen havi zárási hiba";
  }
  const issues = failure ? [failure] : [];
  await ports.report({
    title: failure ? "Havi statisztika-zárás sikertelen" : "Havi statisztika-zárás",
    summary: failure
      ? `${period} hónap zárása nem sikerült; sikeres zárás nem lett visszaigazolva.`
      : products === 0
        ? `${period} hónaphoz nincs termékmegtekintés vagy rendelés; nem készült zárási adat.`
        : `${period} hónap lezárva, ${products} termék adata rögzítve.`,
    rows: [["Időszak", period], ["Rögzített termékek", String(products)], ["Termékmegtekintések", String(views)]],
    issues,
    key: `monthly-${year}-${month}${failure ? "-failed" : ""}`,
  });
  if (failure) throw new Error(failure);
  return { year, month, products, issues };
}