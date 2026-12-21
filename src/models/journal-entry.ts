// src/models/journal-entry.ts
import { Schema } from 'mongoose';
import type { JournalEntry } from '@/services/journal-service';
import { defineModel, stringId, type Stored } from './shared';

export type JournalEntryDocument = Stored<JournalEntry>;

const schema = new Schema<JournalEntryDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        title: { type: String, required: true },
        content: { type: String, required: true },
        imageUrl: String,
        voiceNoteUrl: String,
        category: String,
        tags: { type: [String], default: undefined },
    },
    { collection: 'journalEntries', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, createdAt: -1 });

export const JournalEntryModel = defineModel<JournalEntryDocument>('JournalEntry', schema);
