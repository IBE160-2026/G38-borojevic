import type { NextConfig } from "next";

// Read once at build time: the rewrite target is baked into the build
// (routes-manifest.json). Compose passes http://api:8000 as a build arg.
const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The Field Helper waits up to 40 s for OpenRouter; the default is 30 s.
    proxyTimeout: 50_000,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiInternalUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
