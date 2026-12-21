import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  output: 'standalone',
  // Pin the tracing root to this project (a stray lockfile higher up the
  // drive otherwise makes Next guess the wrong workspace root).
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
