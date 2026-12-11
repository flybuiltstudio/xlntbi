import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  blocked: false,
  demoEmailCount: 0,
  calls: [] as string[],
  send: vi.fn(),
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => "127.0.0.1" }));
vi.mock("./notify.server", () => ({ sendEmails: mocks.send }));
vi.mock("./email-templates/send-email", () => ({ sendRawEmail: mocks.send }));
vi.mock("./app-settings.server", () => ({ getSetting: vi.fn() }));
vi.mock("./newsletter-providers.server", () => ({
  providerConfig: vi.fn(),
  pushSubscriber: vi.fn(),
}));
vi.mock("./products", () => ({
  getProduct: () => ({
    slug: "test-product",
    status: "available",
    download: { fileName: "file.exe", storagePath: "file.exe" },
  }),
}));
vi.mock("./product-categories", () => ({ isKnowledgeProduct: () => false }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => {
      let byEmail = false;
      const chain = {
        select: () => chain,
        eq: (key: string) => {
          byEmail ||= key === "email";
          return chain;
        },
        ilike: () => chain,
        gte: () => chain,
        gt: () => chain,
        insert: () => {
          mocks.calls.push(table);
          return chain;
        },
        single: async () => ({ data: { id: "new" }, error: null }),
        maybeSingle: async () => ({
          data: table === "newsletter_blocklist" && mocks.blocked ? { id: "blocked" } : null,
          error: null,
        }),
        then(resolve: (value: unknown) => unknown) {
          return Promise.resolve({
            count: table === "demo_requests" && byEmail ? mocks.demoEmailCount : 0,
            error: null,
          }).then(resolve);
        },
      };
      return chain;
    },
  },
}));
import { subscribe } from "./newsletter.server";
import { requestDemo } from "./demo-request.server";
beforeEach(() => {
  vi.clearAllMocks();
  mocks.blocked = false;
  mocks.demoEmailCount = 0;
  mocks.calls.length = 0;
});
describe("Public form privacy", () => {
  it("does not disclose newsletter blocklist membership", async () => {
    mocks.blocked = true;
    const result = await subscribe({
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      phone: "",
      company: "",
      website: "",
    });
    expect(result).toEqual({ ok: true, pending: true });
    expect(mocks.calls).toEqual([]);
    expect(mocks.send).not.toHaveBeenCalled();
  });
  it("does not disclose two existing demo requests or send a third", async () => {
    mocks.demoEmailCount = 2;
    const result = await requestDemo({
      productSlug: "test-product",
      name: "Test User",
      email: "test@example.com",
      phone: "",
      companyName: "",
      taxNumber: "",
      hwid: "",
      testUntil: null,
      website: "",
      ipAddress: "127.0.0.1",
      userAgent: "test",
    });
    expect(result).toEqual({ ok: true });
    expect(mocks.calls).toEqual([]);
    expect(mocks.send).not.toHaveBeenCalled();
  });
});
