// src/models/pregnancy.ts
import { Schema } from 'mongoose';
import type { PregnancyRecord } from '@/services/pregnancy-service';
import { defineModel, stringId, type Stored } from './shared';

export type PregnancyDocument = Stored<PregnancyRecord, 'dueDate' | 'lmpDate'> & {
    dueDate: Date;
    lmpDate?: Date;
};

const schema = new Schema<PregnancyDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        calculationMethod: { type: String, enum: ['lmp', 'dueDate'], required: true },
        dueDate: { type: Date, required: true },
        lmpDate: Date,
        cycleLengthDays: Number,
        babyNickname: String,
        pregnancyType: { type: String, enum: ['singleton', 'twins', 'triplets', 'other'], default: 'singleton' },
        status: { type: String, enum: ['active', 'completed', 'miscarried'], default: 'active' },
    },
    { collection: 'pregnancies', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, status: 1 });

export const PregnancyModel = defineModel<PregnancyDocument>('Pregnancy', schema);
