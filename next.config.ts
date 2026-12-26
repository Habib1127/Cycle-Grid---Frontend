/**
 * Next.js Configuration
 * ---------------------
 * Proxies /api/* requests to NEXT_PUBLIC_API_URL (Express backend) so
 * frontend and backend can run and deploy cleanly as separate repositories.
 */

import type { NextConfig } from 'next';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:3000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
