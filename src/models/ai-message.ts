// src/models/ai-message.ts
import { Schema } from 'mongoose';
import type { AIMessage } from '@/services/ai-support-service';
import { defineModel, stringId, type Stored } from './shared';

export type AIMessageDocument = Stored<AIMessage>;

const schema = new Schema<AIMessageDocument>(
    {
        _id: stringId,
        sessionId: { type: String, required: true },
        userId: { type: String, required: true },
        content: { type: String, default: '' },
        role: { type: String, enum: ['user', 'model', 'system'], required: true },
        metadata: {
            type: new Schema(
                {
                    model: String,
                    promptTokenCount: Number,
                    candidatesTokenCount: Number,
                    totalTokenCount: Number,
                    thoughtsTokenCount: Number,
                },
                { _id: false }
            ),
        },
        isSaved: { type: Boolean, default: false },
    },
    { collection: 'aiMessages', timestamps: true, versionKey: false, minimize: false }
);

schema.index({ sessionId: 1, createdAt: -1 });
schema.index({ userId: 1, isSaved: 1, createdAt: -1 });

export const AIMessageModel = defineModel<AIMessageDocument>('AIMessage', schema);
