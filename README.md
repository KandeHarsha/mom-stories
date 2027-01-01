# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.


## Error reporting

Server failures (5xx) go to Sentry through `reportError` in `src/lib/report-error.ts`. `src/lib/sentry-options.ts` removes user data first. Nothing is sent unless `SENTRY_DSN` is set.

| Variable | Needed for |
| --- | --- |
| `SENTRY_DSN` | Sending errors |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Readable stack traces (uploads source maps during the build) |
