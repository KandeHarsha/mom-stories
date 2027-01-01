// src/models/ai-message-report.ts
import { Schema } from 'mongoose';
import { defineModel, stringId } from './shared';

export const AI_MESSAGE_REPORT_REASONS = ['harmful', 'offensive', 'inaccurate', 'other'] as const;
export type AIMessageReportReason = (typeof AI_MESSAGE_REPORT_REASONS)[number];

export interface AIMessageReportDocument {
    _id: string;
    messageId: string;
    userId: string;
    reason: AIMessageReportReason;
    content: string; // The reported AI response, as the user saw it
    status: string;
    createdAt: Date;
    updatedAt: Date;
}

const schema = new Schema<AIMessageReportDocument>(
    {
        _id: stringId,
        messageId: { type: String, required: true },
        userId: { type: String, required: true },
        reason: { type: String, enum: AI_MESSAGE_REPORT_REASONS, required: true },
        content: { type: String, default: '' },
        status: { type: String, default: 'submitted' },
    },
    { collection: 'aiMessageReports', timestamps: true, versionKey: false }
);

schema.index({ messageId: 1, userId: 1 }, { unique: true });
schema.index({ createdAt: -1 });

export const AIMessageReportModel = defineModel<AIMessageReportDocument>('AIMessageReport', schema);
