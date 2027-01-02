import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: [
      "client/src/lib/metaAnalytics.test.ts",
      "client/src/lib/localePath.test.ts",
      "client/src/lib/bookingResult.test.ts",
      "client/src/data/proceedings.test.ts",
    ],
  },
});
