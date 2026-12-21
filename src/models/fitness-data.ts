// src/models/fitness-data.ts
import { Schema } from 'mongoose';
import type { FitnessDataPoint } from '@/services/fitness-service';
import { defineModel, stringId } from './shared';

export type FitnessDataDocument = FitnessDataPoint & {
    _id: string;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
};

const schema = new Schema<FitnessDataDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        date: { type: String, required: true }, // YYYY-MM-DD
        steps: { type: Number, required: true, min: 0 },
        stairsClimbed: { type: Number, required: true, min: 0 },
        caloriesBurned: { type: Number, required: true, min: 0 },
    },
    { collection: 'fitnessData', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, date: -1 }, { unique: true });

export const FitnessDataModel = defineModel<FitnessDataDocument>('FitnessData', schema);
