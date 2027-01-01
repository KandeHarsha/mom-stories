// src/instrumentation.ts
import * as Sentry from '@sentry/nextjs';
import { sentryOptions } from '@/lib/sentry-options';

export function register() {
    Sentry.init(sentryOptions);
}

// Reports errors that no catch handles.
export const onRequestError = Sentry.captureRequestError;
