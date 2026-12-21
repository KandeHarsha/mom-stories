// src/lib/timestamp.ts

export interface SerializedTimestamp {
    seconds: number;
    nanoseconds: number;
}

// The mobile app reads AI support and customer support dates in the { seconds, nanoseconds }
// shape that Firestore timestamps serialize to, so those responses keep it.
export function toSerializedTimestamp(date: Date): SerializedTimestamp {
    const ms = date.getTime();
    const seconds = Math.floor(ms / 1000);
    return { seconds, nanoseconds: (ms - seconds * 1000) * 1_000_000 };
}
