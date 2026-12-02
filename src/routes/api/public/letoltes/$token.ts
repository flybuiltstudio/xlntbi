import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/letoltes/$token")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { resolveDownload } = await import("@/lib/download.server");
        const result = await resolveDownload(params.token);

        if (result.ok && result.proxy) {
          // Stream DEMO files so closing a request revokes access immediately.
          const upstream = await fetch(result.url);
          if (!upstream.ok || !upstream.body) {
            return new Response(null, {
              status: 302,
              headers: { Location: "/letoltes-hiba?ok=error", "Cache-Control": "no-store" },
            });
          }
          const headers = new Headers({ "Cache-Control": "no-store" });
          for (const h of ["content-type", "content-length", "content-disposition"]) {
            const v = upstream.headers.get(h);
            if (v) headers.set(h, v);
          }
          return new Response(upstream.body, { status: 200, headers });
        }

        if (result.ok) {
          return new Response(null, {
            status: 302,
            headers: { Location: result.url, "Cache-Control": "no-store" },
          });
        }

        return new Response(null, {
          status: 302,
          headers: {
            Location: `/letoltes-hiba?ok=${result.reason}`,
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
