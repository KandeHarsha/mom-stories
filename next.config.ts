
import type {NextConfig} from 'next';
import { withSentryConfig } from '@sentry/nextjs/config';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
    domains: [
      'firebasestorage.googleapis.com',
    ],
  },
};

export default withSentryConfig(nextConfig, {
  // Uploads source maps when these are set, so that Sentry shows readable stack traces.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  // Only errors are reported, so libraries don't need to be instrumented for tracing.
  buildTimeInstrumentation: false,
  telemetry: false,
});
