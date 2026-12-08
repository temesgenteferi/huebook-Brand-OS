import type { NextConfig } from "next";

// Stage A: the public guide is a static site (`npm run build` -> `out/`).
// cacheComponents / partialPrefetching are not supported with static export.
// `next dev` runs without `output: 'export'` so the local editor (Phase 2)
// can use route handlers that write to `content/`.
const isProdBuild = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: isProdBuild ? "export" : undefined,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
