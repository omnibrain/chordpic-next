// This file configures the initialization of Sentry on the browser.
// The config you add here will be used whenever a page is visited.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/
//
// Named `instrumentation-client` because the SDK stopped picking up
// `sentry.client.config.js` in v9; under that name nothing was reported from
// the browser at all.

import * as Sentry from '@sentry/nextjs';

const SENTRY_DSN = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: SENTRY_DSN || 'https://e34c5fd2adc64d2a96fd7179e6564d21@o4504032663240704.ingest.sentry.io/4504032664223744',
  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: 0.1,
  // AdSense's own scripts throw (e.g. "int64" on visibilitychange) and get
  // caught by Sentry's addEventListener wrapper; nothing we can fix.
  beforeSend(event) {
    // Pages saved to disk and reopened offline (CookieYes then throws on the origin).
    if (event.request?.url?.startsWith('file:')) return null;
    const frames = event.exception?.values?.flatMap((v) => v.stacktrace?.frames ?? []) ?? [];
    if (frames.some((f) => f.filename?.includes('/pagead/'))) return null;
    // A browser extension injects app:///executors/*.js ("reading 'M_ID'").
    if (frames.some((f) => f.filename?.startsWith('app:///executors/'))) return null;
    return event;
  },
  // A writing/dictation extension rejects with "Request timeout <name>.getValue".
  ignoreErrors: [/^Non-Error promise rejection captured with value: Request timeout /],
  // ...
  // Note: if you want to override the automatic release value, do not set a
  // `release` value here - use the environment variable `SENTRY_RELEASE`, so
  // that it will also get attached to your source maps
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
