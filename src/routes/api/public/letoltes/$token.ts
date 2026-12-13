import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/letoltes/$token")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { resolveDownload, isResumeRange } = await import("@/lib/download.server");
        const resume = isResumeRange(request.headers.get("range"));
        const result = await resolveDownload(params.token, { resume });

        if (result.ok) {
          const { streamDownload } = await import("@/lib/download-response");
          return streamDownload(result.url, request);
        }

        // Download managers must not save an HTML error page into the file.
        if (request.headers.get("range")) {
          return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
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
