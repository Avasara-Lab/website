import type { NextConfig } from "next";

const velaOrigin = process.env.VELA_ORIGIN?.trim().replace(/\/$/, "") ?? "";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    if (!velaOrigin) return [];
    return [
      { source: "/vela", destination: `${velaOrigin}/vela` },
      { source: "/vela/:path*", destination: `${velaOrigin}/vela/:path*` },
    ];
  },
};

export default nextConfig;
