// src/models/ai-session.ts
import { Schema } from 'mongoose';
import type { AISession } from '@/services/ai-support-service';
import { defineModel, stringId, type Stored } from './shared';

export type AISessionDocument = Stored<AISession>;

const schema = new Schema<AISessionDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        title: { type: String, required: true },
    },
    { collection: 'aiSessions', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, updatedAt: -1 });

export const AISessionModel = defineModel<AISessionDocument>('AISession', schema);
