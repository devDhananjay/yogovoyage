import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Allow LAN IP access during local testing (phone / other devices)
  allowedDevOrigins: ["10.112.35.129", "127.0.0.1", "localhost"],
  experimental: {
    proxyClientMaxBodySize: "6mb",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
