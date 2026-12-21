import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Content Security Policy. Everything the page loads is same-origin: fonts
 * are self-hosted by next/font, images/video live in /public, the globe
 * worker and the world atlas are bundled. 'unsafe-inline' scripts are needed
 * for the inline bootstrap scripts of a statically prerendered App Router
 * page (nonces would force dynamic rendering); inline styles are set by
 * framer-motion. 'unsafe-eval' is only allowed in `next dev` (React Refresh).
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

/**
 * Shipped as Report-Only first: browsers log violations in the console but
 * block nothing, so the live site cannot break. After checking a preview
 * deployment's console is clean, change this to 'Content-Security-Policy'.
 */
const CSP_HEADER_NAME = 'Content-Security-Policy-Report-Only';

const securityHeaders = [
  { key: CSP_HEADER_NAME, value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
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
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
