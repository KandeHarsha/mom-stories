// src/models/vaccine.ts
import { Schema } from 'mongoose';
import type { Vaccine } from '@/services/vaccination-service';
import { defineModel } from './shared';

export type VaccineDocument = Omit<Vaccine, 'id'> & { _id: string };

const schema = new Schema<VaccineDocument>(
    {
        _id: { type: String, required: true }, // readable slug, e.g. "dtap1"
        order: { type: Number, required: true },
        name: { type: String, required: true },
        age: { type: String, required: true },
        dose: { type: String, required: true },
        description: { type: String, required: true },
    },
    { collection: 'vaccines', versionKey: false }
);

export const VaccineModel = defineModel<VaccineDocument>('Vaccine', schema);
