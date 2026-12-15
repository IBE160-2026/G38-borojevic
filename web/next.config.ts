import type { NextConfig } from "next";

// Read once at build time: the rewrite target is baked into the build
// (routes-manifest.json). Compose passes http://api:8000 as a build arg.
const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

// Sent on every response, pages and /api alike. No full Content-Security-Policy:
// Next.js inlines scripts, and a strict policy would need nonces on every
// page. frame-ancestors alone stops the app being framed (clickjacking on the
// Safety Gate's hold-ring). The photo is picked with a file input, so the
// camera API is never needed and is turned off with the rest.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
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
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
