import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // No unit tests yet; the first arrive in Story 1.4.
    passWithNoTests: true,
    // Playwright owns e2e/.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
