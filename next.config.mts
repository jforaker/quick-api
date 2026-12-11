import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import type { NextConfig } from 'next';

initOpenNextCloudflareForDev();

export default {
  agentRules: false,
  poweredByHeader: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ['192.168.1.221'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
          },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
} satisfies NextConfig;
