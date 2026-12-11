import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  order: null as Record<string, unknown> | null,
  filters: vi.fn(),
  checkCoupon: vi.fn(),
  retrieve: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (data: unknown): unknown => data;
    return {
      inputValidator(fn: typeof validate) {
        validate = fn;
        return this;
      },
      handler(fn: (input: { data: unknown }) => unknown) {
        return ({ data }: { data: unknown }) => fn({ data: validate(data) });
      },
    };
  },
}));
vi.mock("./stripe.server", () => ({
  createStripeClient: () => ({ checkout: { sessions: { retrieve: mocks.retrieve } } }),
  getStripeErrorMessage: () => "error",
}));
vi.mock("./coupon-validate.server", () => ({ checkPromotionCode: mocks.checkCoupon }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const chain = {
        select: () => chain,
        eq: (...args: unknown[]) => {
          mocks.filters(...args);
          return chain;
        },
        maybeSingle: async () => ({ data: mocks.order, error: null }),
      };
      return chain;
    },
  },
}));
import { getCheckoutSummary, validatePromotionCode } from "@/utils/payments.functions";
const token = "a".repeat(48);
beforeEach(() => {
  vi.clearAllMocks();
  mocks.order = null;
  mocks.checkCoupon.mockResolvedValue({ ok: false, message: "Invalid coupon" });
});
describe("Payment handler ownership", () => {
  it("does not call the payment provider for another session", async () => {
    mocks.order = {
      id: "order",
      checkout_session_id: "cs_own_session_123",
      checkout_environment: "live",
    };
    expect(
      await getCheckoutSummary({
        data: {
          orderNumber: "ORDER-1",
          token,
          sessionId: "cs_other_session_123",
          environment: "live",
        },
      }),
    ).toEqual({ ok: false });
    expect(mocks.retrieve).not.toHaveBeenCalled();
  });
  it("does not call the payment provider for another environment", async () => {
    mocks.order = {
      id: "order",
      checkout_session_id: "cs_own_session_123",
      checkout_environment: "live",
    };
    expect(
      await getCheckoutSummary({
        data: {
          orderNumber: "ORDER-1",
          token,
          sessionId: "cs_own_session_123",
          environment: "sandbox",
        },
      }),
    ).toEqual({ ok: false });
    expect(mocks.retrieve).not.toHaveBeenCalled();
  });
  it("reads back the summary for a stored session with the buyer token", async () => {
    mocks.order = {
      id: "order",
      checkout_session_id: "cs_own_session_123",
      checkout_environment: "live",
    };
    mocks.retrieve.mockResolvedValue({
      metadata: { orderNumber: "ORDER-1" },
      amount_total: 790000,
      currency: "huf",
      payment_status: "unpaid",
    });
    const result = await getCheckoutSummary({
      data: { orderNumber: "ORDER-1", token, sessionId: "cs_own_session_123", environment: "live" },
    });
    expect(result).toMatchObject({ ok: true, totalAmount: 7900 });
    expect(mocks.filters).toHaveBeenCalledWith("checkout_token", token);
  });
  it("does not log failed coupons based on an email and order number alone", async () => {
    mocks.order = { email: "buyer@example.com", payment_status: "unpaid" };
    await validatePromotionCode({
      data: {
        code: "TEST",
        environment: "live",
        orderNumber: "ORDER-1",
        email: "buyer@example.com",
      },
    });
    expect(mocks.checkCoupon).toHaveBeenCalledWith(expect.anything(), { log: false });
    expect(mocks.filters).not.toHaveBeenCalled();
  });
  it("requires the private buyer token before logging a failed coupon", async () => {
    mocks.order = { email: "buyer@example.com", payment_status: "unpaid" };
    await validatePromotionCode({
      data: {
        code: "TEST",
        environment: "live",
        orderNumber: "ORDER-1",
        email: "buyer@example.com",
        checkoutToken: token,
      },
    });
    expect(mocks.filters).toHaveBeenCalledWith("checkout_token", token);
    expect(mocks.checkCoupon).toHaveBeenCalledWith(expect.anything(), { log: true });
  });
});
