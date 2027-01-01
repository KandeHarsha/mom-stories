// src/lib/report-error.ts
import * as Sentry from '@sentry/nextjs';

interface ReportContext {
    /** HTTP status the request ends with. Leave out if the request carries on despite the error. */
    status?: number;
    /** What was being done. Use it where the route alone does not say. */
    operation?: string;
    /** Our own error code, such as AI_QUOTA. */
    code?: string;
}

/**
 * Sends a server failure to Sentry. Call it from every catch that answers with a 5xx or swallows
 * the error. Leave out expected failures (4xx). Services that rethrow should pass the original
 * error as `cause` instead, so that each failed request is reported once.
 *
 * The route is added by Sentry, and user data is removed in sentry-options.ts.
 */
export function reportError(error: unknown, { status, operation, code }: ReportContext = {}): void {
    Sentry.captureException(error, { tags: { status, operation, code } });
}
