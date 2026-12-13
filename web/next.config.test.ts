import { afterEach, describe, expect, it, vi } from "vitest";

// next.config.ts reads API_INTERNAL_URL once, when the config module loads
// (at build time). These tests load a fresh copy of the module per case.
async function loadRewrites() {
  vi.resetModules();
  const { default: config } = await import("./next.config");
  const rewrites = await config.rewrites!();
  if (!Array.isArray(rewrites)) throw new Error("expected a rewrite array");
  return rewrites;
}

describe("next.config /api rewrite", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("defaults the target to http://localhost:8000", async () => {
    vi.stubEnv("API_INTERNAL_URL", undefined);
    expect(await loadRewrites()).toEqual([
      {
        source: "/api/:path*",
        destination: "http://localhost:8000/api/:path*",
      },
    ]);
  });

  it("uses API_INTERNAL_URL from the environment at load time", async () => {
    vi.stubEnv("API_INTERNAL_URL", "http://api:8000");
    expect(await loadRewrites()).toEqual([
      { source: "/api/:path*", destination: "http://api:8000/api/:path*" },
    ]);
  });

  it("keeps the target it loaded with when the variable changes later", async () => {
    vi.stubEnv("API_INTERNAL_URL", "http://localhost:8001");
    vi.resetModules();
    const { default: config } = await import("./next.config");
    vi.stubEnv("API_INTERNAL_URL", "http://localhost:8000");
    const rewrites = await config.rewrites!();
    expect(rewrites).toEqual([
      {
        source: "/api/:path*",
        destination: "http://localhost:8001/api/:path*",
      },
    ]);
  });
});
