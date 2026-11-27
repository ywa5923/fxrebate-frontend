import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for `"use cache"` / `cacheLife` (Next.js 16 Cache Components)
  cacheComponents: true,
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96],
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.cloudflare.com",
      },
      {
        protocol: "https",
        hostname: "imagedelivery.net",
      },
      {
        protocol: "https",
        hostname: "**.imagedelivery.net",
      },
      {
        protocol: "https",
        hostname: "**.r2.dev",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        protocol: "https",
        hostname: "pub-3cbdb33cc7ba41f996c3316b5dd20bbc.r2.dev",
      },
    ],
  },
  logging: {
    browserToTerminal: true,
  },
  // Allow production builds to succeed even if there are TypeScript or ESLint errors.
  // Remember to re-enable enforcement when ready.
  typescript: {
    ignoreBuildErrors: true,
  },
  // eslint: {
  //   ignoreDuringBuilds: true,, run pnpm lint to see errors
  // },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ["framer-motion"],
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  output: process.env.VINEXT_BUILD === "true"
    ? undefined
    : "standalone",
  async rewrites() {
    return [
      // {
      //     source: '/en/etst',
      //     destination: '/en/forex-broker/forex-brokers-reviews',
      //     locale: false // Use `locale: false` so that the prefix matches the desired locale correctly
      // },
      // {
      //     source: '/ro/brokeri/:id/:broker_name',
      //     destination: '/ro/brokers/:id/:broker_name',
      //     locale: false
      // }
    ];
  },
};

export default nextConfig;
