// src/models/child.ts
import { Schema } from 'mongoose';
import type { ChildProfile } from '@/services/child-service';
import { defineModel, stringId, type Stored } from './shared';

interface Measurement {
    value: number;
    date: Date;
}

export type ChildDocument = Stored<ChildProfile, 'birthday' | 'height' | 'weight'> & {
    birthday: Date;
    height: Measurement[];
    weight: Measurement[];
};

const measurementSchema = new Schema<Measurement>(
    {
        value: { type: Number, required: true },
        date: { type: Date, required: true },
    },
    { _id: false }
);

const schema = new Schema<ChildDocument>(
    {
        _id: stringId,
        parentId: { type: String, required: true, index: true },
        name: { type: String, required: true },
        birthday: { type: Date, required: true },
        gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
        height: [measurementSchema],
        weight: [measurementSchema],
    },
    { collection: 'children', timestamps: true, versionKey: false }
);

export const ChildModel = defineModel<ChildDocument>('Child', schema);
