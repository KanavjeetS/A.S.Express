import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

async function headerMap(): Promise<Map<string, string>> {
  const rules = await nextConfig.headers!();
  const all = rules.find((r) => r.source === '/:path*');
  expect(all).toBeDefined();
  return new Map(all!.headers.map((h) => [h.key, h.value]));
}

describe('security headers', () => {
  it('sends the hardening headers on every route', async () => {
    const headers = await headerMap();
    expect(headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(headers.get('X-Frame-Options')).toBe('DENY');
    expect(headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(headers.get('Permissions-Policy')).toContain('camera=()');
    expect(headers.get('Strict-Transport-Security')).toMatch(/^max-age=\d+/);
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it('keeps the CSP same-origin and blocks framing and plugins', async () => {
    const headers = await headerMap();
    const csp =
      headers.get('Content-Security-Policy') ??
      headers.get('Content-Security-Policy-Report-Only');
    expect(csp).toBeDefined();
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/https?:\/\//);
  });
});
