// src/models/user-vaccination-status.ts
import { Schema } from 'mongoose';
import type { UserVaccinationStatus } from '@/services/vaccination-service';
import { defineModel, stringId } from './shared';

export type UserVaccinationStatusDocument = UserVaccinationStatus & {
    _id: string;
    createdAt: Date;
    updatedAt: Date;
};

const schema = new Schema<UserVaccinationStatusDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        vaccineId: { type: String, required: true },
        status: { type: Number, enum: [0, 1], default: 0 }, // 0 pending, 1 completed
        imageUrl: String,
    },
    { collection: 'userVaccinationStatus', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, vaccineId: 1 }, { unique: true });

export const UserVaccinationStatusModel = defineModel<UserVaccinationStatusDocument>('UserVaccinationStatus', schema);
