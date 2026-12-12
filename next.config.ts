import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    reactStrictMode: true,
    output: isDev ? undefined : 'export',
    pageExtensions: isDev
      ? ['tsx', 'ts', 'jsx', 'js', 'dev.ts']
      : ['tsx', 'ts', 'jsx', 'js'],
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
}
