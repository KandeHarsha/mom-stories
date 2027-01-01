// src/lib/sentry-options.ts
import type { ErrorEvent, EventHint, NodeOptions } from '@sentry/nextjs';

// Contexts that describe the server. Anything else, such as the request path, is dropped.
const SAFE_CONTEXTS = ['app', 'cloud_resource', 'device', 'os', 'runtime', 'trace'];

const NULL_ACCESS = /^Cannot (read|set) properties of (undefined|null) \((reading|setting) '[\w$]+'\)$/;

/**
 * Removes anything a user may have typed from an error message. Libraries quote the
 * offending value, so everything from the first quote or brace to the last one goes.
 */
function redactMessage(message: string): string {
    if (NULL_ACCESS.test(message)) return message;

    return message
        .replace(/["'`{][\s\S]*["'`}]/, '[redacted]')
        .replace(/\b[a-z][a-z\d+.-]*:\/\/\S+/gi, '[url]')
        .replace(/[^\s<>@]+@[^\s<>@]+/g, '[email]')
        .slice(0, 300);
}

/** A replacement for messages that are mostly user data, or undefined if redacting is enough. */
function describeError(error: any): string | undefined {
    switch (error?.name) {
        case 'ValidationError': {
            const fields = Object.entries<any>(error.errors ?? {}).map(([path, e]) => `${path} (${e?.kind ?? 'invalid'})`);
            return `Validation failed: ${fields.join(', ')}`;
        }
        case 'CastError':
            return `Cast to ${error.kind} failed for ${error.path}`;
        case 'MongoServerError':
            return `MongoDB error ${error.code ?? ''} ${error.codeName ?? ''}`.trim();
        case 'ApiError':
            return `API returned ${error.status ?? 'an error'}`;
    }
}

/**
 * Keeps health data, journal text, emails and login codes out of Sentry. Only the error type,
 * redacted message, stack trace, route and our own tags are sent.
 */
export function scrubEvent(event: ErrorEvent, hint: EventHint): ErrorEvent {
    const descriptions = new Map<string, string>();
    let error = hint.originalException as any;
    for (let depth = 0; error && depth < 10; depth++) {
        const description = describeError(error);
        if (description) descriptions.set(String(error.message), description);
        error = error.cause;
    }

    for (const exception of event.exception?.values ?? []) {
        if (exception.value) {
            exception.value = descriptions.get(exception.value) ?? redactMessage(exception.value);
        }
        delete exception.mechanism?.data;
    }

    // Better Auth puts reset and deletion tokens in its URLs.
    event.transaction = event.transaction?.replace(/\/api\/auth\/.*/, '/api/auth/[...all]');
    event.contexts = Object.fromEntries(
        Object.entries(event.contexts ?? {}).filter(([name]) => SAFE_CONTEXTS.includes(name))
    );
    delete event.request;
    delete event.user;
    delete event.breadcrumbs;
    delete event.extra;
    return event;
}

export const sentryOptions: NodeOptions = {
    dsn: process.env.SENTRY_DSN,
    enabled: Boolean(process.env.SENTRY_DSN),
    includeLocalVariables: false,
    maxBreadcrumbs: 0,
    dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        genAI: { inputs: false, outputs: false },
    },
    // Dedupe drops an error that looks like the previous one, even if it came from another request.
    integrations: (defaults) => defaults.filter(({ name }) => name !== 'Dedupe'),
    beforeSend: scrubEvent,
};
