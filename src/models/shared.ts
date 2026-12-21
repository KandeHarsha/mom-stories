// src/models/shared.ts
import mongoose, { type Model, type Schema } from 'mongoose';

// IDs are stored as strings, as they were in Firestore, so looking up an unknown or
// malformed ID finds nothing instead of throwing a cast error.
export const stringId = {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString(),
};

// Reuses the compiled model when Next.js hot reloads the module.
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
    return (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

// Every stored document has these fields; services expose `_id` as `id`.
export type Stored<T, OmittedKeys extends keyof T = never> =
    Omit<T, 'id' | 'createdAt' | 'updatedAt' | OmittedKeys> & {
        _id: string;
        createdAt: Date;
        updatedAt: Date;
    };
