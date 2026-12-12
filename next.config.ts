import type { NextConfig } from 'next';

const isStaticExport = process.env.NEXT_OUTPUT_EXPORT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isStaticExport ? 'export' : undefined,
  turbopack: {
    root: process.cwd(),
  },
  allowedDevOrigins: ['*.run.app', 'localhost', '127.0.0.1'],
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

export default nextConfig;
