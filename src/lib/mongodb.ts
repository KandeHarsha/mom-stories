// src/lib/mongodb.ts
import mongoose from 'mongoose';

// Production data lives in its own database; every other environment uses the dev one.
export const DATABASE_NAME = process.env.ENV === 'production' ? 'mom-stories-prod' : 'mom-stories-dev';

// Stops request values such as { "$ne": null } from being run as query operators.
// Operators written in our own code must be wrapped in mongoose.trusted().
mongoose.set('sanitizeFilter', true);

// Cached on globalThis so hot reloads and warm serverless invocations reuse one connection.
const globalForMongoose = globalThis as typeof globalThis & {
    mongooseConnection?: Promise<typeof mongoose>;
};

export function connectToDatabase(): Promise<typeof mongoose> {
    if (!globalForMongoose.mongooseConnection) {
        const uri = process.env.MONGODB_CLUSTER_URL;
        if (!uri) {
            return Promise.reject(new Error('MONGODB_CLUSTER_URL is not set.'));
        }

        globalForMongoose.mongooseConnection = mongoose
            .connect(uri, { dbName: DATABASE_NAME })
            .catch((error) => {
                // Let the next request try again instead of caching the failure.
                globalForMongoose.mongooseConnection = undefined;
                throw error;
            });
    }
    return globalForMongoose.mongooseConnection;
}
