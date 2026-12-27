import { ApiError } from '@google/genai';

export type AISupportErrorCode = 'AI_BUSY' | 'AI_QUOTA' | 'AI_CONFIG' | 'AI_ERROR';

/** A Gemini failure, sorted by what someone has to do about it. */
export class AISupportError extends Error {
  constructor(
    readonly code: AISupportErrorCode,
    readonly httpStatus: number,
    message: string,
  ) {
    super(message);
    this.name = 'AISupportError';
  }
}

const TRANSIENT_STATUSES = [500, 502, 503, 504];
const RETRY_DELAYS_MS = [1000, 2500];

// Google now serves gemini-3.5-flash from 3.6 Flash, so 3.6 would not be a separate fallback.
const PRIMARY_MODEL = process.env.GEMINI_PRIMARY_MODEL || 'gemini-3.5-flash';
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite';

function isTransient(error: unknown): error is ApiError {
  return error instanceof ApiError && TRANSIENT_STATUSES.includes(error.status);
}

/** Retries short Gemini outages. Quota and key errors fail straight away. */
export async function withGeminiRetry<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (!isTransient(error) || attempt >= RETRY_DELAYS_MS.length) throw error;
      console.warn(`Gemini returned ${error.status}, retrying (attempt ${attempt + 2})`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
    }
  }
}

/**
 * Answers with the main model, and starts the answer over on the fallback if the main one stays down.
 * Starting over keeps one model's function calls out of the other's conversation.
 */
export async function withModelFallback<T>(answer: (model: string) => Promise<T>): Promise<T> {
  try {
    return await answer(PRIMARY_MODEL);
  } catch (error) {
    if (!isTransient(error)) throw error;
    console.warn(`${PRIMARY_MODEL} is still returning ${error.status}, switching to ${FALLBACK_MODEL}`);
    return answer(FALLBACK_MODEL);
  }
}

export function toAISupportError(error: unknown): AISupportError {
  if (error instanceof AISupportError) return error;

  const status = error instanceof ApiError ? error.status : undefined;
  const message = error instanceof Error ? error.message : String(error);

  if (status === 429) {
    return new AISupportError('AI_QUOTA', 503, 'Mira is unavailable right now. Please try again later.');
  }
  if (isTransient(error)) {
    return new AISupportError('AI_BUSY', 503, 'Mira is busy right now. Please try again in a moment.');
  }
  // Google reports an invalid key as 400, and a blocked or leaked one as 401 or 403.
  if (status === 401 || status === 403 || /api key/i.test(message)) {
    return new AISupportError('AI_CONFIG', 500, 'Mira is unavailable right now. Please try again later.');
  }
  return new AISupportError('AI_ERROR', 500, 'Mira had trouble answering. Please try again in a moment.');
}
