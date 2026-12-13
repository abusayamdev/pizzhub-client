import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Menu photos are uploaded to ImgBB.
    remotePatterns: [{ protocol: "https", hostname: "i.ibb.co" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
