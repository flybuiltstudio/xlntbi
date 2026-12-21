import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { billingoWebhookAuthorized, cronAuthorized } from "./cron-auth.server";

const URL_BASE = "https://example.test/api/public/x/cron";

describe("outside-callable endpoint secrets", () => {
  beforeEach(() => {
    process.env["MAINTENANCE_CRON_TOKEN"] = "cron-value-1";
    process.env["BILLINGO_WEBHOOK_SECRET"] = "hook-value-1";
  });
  afterEach(() => {
    delete process.env["MAINTENANCE_CRON_TOKEN"];
    delete process.env["BILLINGO_WEBHOOK_SECRET"];
  });

  it("accepts the secret in the header", () => {
    expect(
      cronAuthorized(new Request(URL_BASE, { headers: { "x-cron-secret": "cron-value-1" } })),
    ).toBe(true);
    expect(
      billingoWebhookAuthorized(
        new Request(URL_BASE, { headers: { "x-webhook-secret": "hook-value-1" } }),
      ),
    ).toBe(true);
  });

  it("rejects the cron secret in the URL", () => {
    expect(cronAuthorized(new Request(`${URL_BASE}?secret=cron-value-1`))).toBe(false);
  });

  it("still accepts the Billingo secret in the URL, and only the right one", () => {
    expect(billingoWebhookAuthorized(new Request(`${URL_BASE}?secret=hook-value-1`))).toBe(true);
    expect(billingoWebhookAuthorized(new Request(`${URL_BASE}?secret=hook-value-2`))).toBe(false);
    expect(billingoWebhookAuthorized(new Request(`${URL_BASE}?secret=`))).toBe(false);
    expect(billingoWebhookAuthorized(new Request(URL_BASE))).toBe(false);
  });

  it("rejects a wrong or missing header and an unset secret", () => {
    expect(cronAuthorized(new Request(URL_BASE))).toBe(false);
    expect(
      cronAuthorized(new Request(URL_BASE, { headers: { "x-cron-secret": "cron-value-2" } })),
    ).toBe(false);
    delete process.env["MAINTENANCE_CRON_TOKEN"];
    expect(cronAuthorized(new Request(URL_BASE, { headers: { "x-cron-secret": "" } }))).toBe(false);
  });
});
