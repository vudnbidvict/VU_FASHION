import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    // Local escape hatch for networks that block server-side image fetches.
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "1",
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  experimental: {
    serverActions: {
      // Admin image uploads (max 8 MB per file + multipart overhead)
      bodySizeLimit: "9mb",
    },
  },
};

export default nextConfig;
