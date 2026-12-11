import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ header: vi.fn(), rpc: vi.fn() }));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: mocks.header }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
import { consumeRequestAttempt, trustedClientIp } from "./request-throttle.server";
beforeEach(() => {
  vi.clearAllMocks();
});
describe("Private-history independent request throttling", () => {
  it("ignores a caller's forwarded address", () => {
    mocks.header.mockImplementation((key: string) =>
      key === "x-forwarded-for" ? "192.0.2.50" : undefined,
    );
    expect(trustedClientIp()).toBe("unknown");
    expect(mocks.header).toHaveBeenCalledTimes(1);
    expect(mocks.header).toHaveBeenCalledWith("cf-connecting-ip");
  });
  it("uses hashed attempt keys and the five-per-ten-minute order limit", async () => {
    mocks.header.mockReturnValue("192.0.2.1");
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    expect(await consumeRequestAttempt("order", 600, 5)).toBe(true);
    expect(mocks.rpc).toHaveBeenCalledWith("consume_request_attempt", {
      _key: expect.stringMatching(/^[a-f0-9]{64}$/),
      _window_seconds: 600,
      _maximum: 5,
    });
  });
  it("fails closed when the attempt counter cannot be read", async () => {
    mocks.header.mockReturnValue("192.0.2.1");
    mocks.rpc.mockResolvedValue({ data: null, error: { message: "unavailable" } });
    expect(await consumeRequestAttempt("free-download", 3600, 5)).toBe(false);
  });
});
