import { describe, expect, it, vi } from "vitest";
import { closeMonthlyStats, type MonthlyClosePorts } from "./monthly-stats-close.server";

const now = new Date("2027-01-01T02:30:00Z");
const row = { product_slug: "example", product_name: "", views: 1871, orders_count: 0, paid_count: 0, revenue: 0 };
function ports(data: unknown = [row]): MonthlyClosePorts {
  return {
    read: vi.fn(async () => ({ data, error: null })),
    save: vi.fn(async () => ({ error: null })),
    report: vi.fn(async () => {}),
  };
}
describe("monthly statistics closure", () => {
  it("records product views even when there are no orders", async () => {
    const p = ports();
    expect(await closeMonthlyStats(p, now)).toEqual({ year: 2026, month: 12, products: 1, issues: [] });
    expect(p.read).toHaveBeenCalledWith(2026, 12);
    expect(p.save).toHaveBeenCalledWith([{ ...row, year: 2026, month: 12, closed_at: now.toISOString() }]);
    expect(p.report).toHaveBeenCalledWith(expect.objectContaining({ rows: expect.arrayContaining([["Termékmegtekintések", "1871"]]) }));
  });
  it("does not call an empty period closed", async () => {
    const p = ports([]);
    expect((await closeMonthlyStats(p, now)).products).toBe(0);
    expect(p.save).not.toHaveBeenCalled();
    expect(p.report).toHaveBeenCalledWith(expect.objectContaining({ summary: expect.stringContaining("nem készült zárási adat") }));
  });
  it("reports read failure and rejects without writing any snapshots", async () => {
    const p = ports();
    p.read = vi.fn(async () => ({ data: null, error: { message: "read failed" } }));
    await expect(closeMonthlyStats(p, now)).rejects.toThrow("read failed");
    expect(p.save).not.toHaveBeenCalled();
    expect(p.report).toHaveBeenCalledWith(expect.objectContaining({ title: "Havi statisztika-zárás sikertelen" }));
  });
  it("does not treat a null response as zero products", async () => {
    const p = ports(null);
    await expect(closeMonthlyStats(p, now)).rejects.toThrow();
    expect(p.save).not.toHaveBeenCalled();
  });
  it("does not report success when snapshot persistence fails", async () => {
    const p = ports();
    p.save = vi.fn(async () => ({ error: { message: "write failed" } }));
    await expect(closeMonthlyStats(p, now)).rejects.toThrow("write failed");
    expect(p.report).toHaveBeenCalledWith(expect.objectContaining({ title: "Havi statisztika-zárás sikertelen", key: "monthly-2026-12-failed" }));
  });
  it("handles thrown connection failures without a success report", async () => {
    const p = ports();
    p.read = vi.fn(async () => { throw new Error("connection failed"); });
    await expect(closeMonthlyStats(p, now)).rejects.toThrow("connection failed");
    expect(p.save).not.toHaveBeenCalled();
  });
});