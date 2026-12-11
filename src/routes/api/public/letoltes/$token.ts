import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/letoltes/$token")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { resolveDownload } = await import("@/lib/download.server");
        const result = await resolveDownload(params.token);

        if (result.ok) {
          const { streamDownload } = await import("@/lib/download-response");
          return streamDownload(result.url, request);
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
