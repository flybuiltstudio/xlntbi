import { defineConfig } from "vitest/config";

// Exercise security boundaries directly without Start's RPC build transform.
export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  test: {
    include: [
      "src/lib/payments-security.test.ts",
      "src/lib/public-form-privacy.test.ts",
      "src/lib/checkout-security.test.ts",
      "src/lib/spreadsheet-safe.test.ts",
      "src/lib/download-response.test.ts",
      "src/lib/download-access.test.ts",
      "src/lib/request-throttle.test.ts",
    ],
  },
});
