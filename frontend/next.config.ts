import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from any domain for company logos
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Forward /api requests to FastAPI backend in development
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
