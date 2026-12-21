import { createFileRoute } from "@tanstack/react-router";

import { billingoWebhookAuthorized } from "@/lib/cron-auth.server";

/**
 * Billingo webhook endpoint.
 *
 * The caller is verified with a shared secret passed either as `?secret=` or
 * in the `x-webhook-secret` header (Billingo documents no custom headers for
 * its webhook calls). The payload itself is never
 * trusted: the document is re-fetched from the Billingo API before anything is
 * written.
 *
 * The endpoint can be switched off from the admin UI (`app_settings` →
 * `billingo_webhook.enabled`); while off it answers 410 and processes nothing.
 */
async function readPayload(request: Request): Promise<any> {
  const text = await request.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    // Billingo may post form-encoded data.
    return Object.fromEntries(new URLSearchParams(text).entries());
  }
}

export const Route = createFileRoute("/api/public/billingo/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!billingoWebhookAuthorized(request)) {
          return new Response("Unauthorized", { status: 401 });
        }
        const { billingoWebhookEnabled } = await import("@/lib/app-settings.server");
        if (!(await billingoWebhookEnabled())) {
          return new Response("Billingo webhook disabled", { status: 410 });
        }
        try {
          const payload = await readPayload(request);
          const { handleBillingoWebhook } = await import("@/lib/billingo-webhook.server");
          const result = await handleBillingoWebhook(payload);
          if (!result.handled) {
            console.log("Billingo webhook skipped:", result.reason);
          } else {
            console.log(
              `Billingo webhook: ${result.orderNumber} → számla ${result.invoiceNumber ?? "-"}${
                result.markedPaid ? " (fizetettre állítva)" : ""
              }`,
            );
          }
          return Response.json({ received: true, ...result });
        } catch (e) {
          console.error("Billingo webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
