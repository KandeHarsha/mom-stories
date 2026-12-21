// src/models/medication.ts
import { Schema } from 'mongoose';
import type { Medication } from '@/services/medication-service';
import { defineModel, stringId, type Stored } from './shared';

export type MedicationDocument = Stored<Medication>;

const schema = new Schema<MedicationDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        title: { type: String, required: true },
        frequency: { type: String, enum: ['daily', 'weekly'] },
        dosage: String,
        type: { type: String, enum: ['tablet', 'tonic', 'powder', 'drops'] },
        reminderTime: {
            type: new Schema(
                {
                    hour: { type: Number, required: true, min: 0, max: 23 },
                    minute: { type: Number, required: true, min: 0, max: 59 },
                },
                { _id: false }
            ),
        },
        weekday: { type: Number, min: 1, max: 7 }, // 1 (Sun) - 7 (Sat)
        notificationId: String,
    },
    { collection: 'medications', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, createdAt: -1 });

export const MedicationModel = defineModel<MedicationDocument>('Medication', schema);
