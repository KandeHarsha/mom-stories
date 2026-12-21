// src/models/user-profile.ts
import { Schema } from 'mongoose';
import type { UserProfile } from '@/services/user-service';
import { defineModel, type Stored } from './shared';

export type UserProfileDocument = Partial<Stored<UserProfile>> & {
    _id: string;
    name?: string;
    stepGoal?: number;
};

const schema = new Schema<UserProfileDocument>(
    {
        _id: { type: String, required: true }, // the Better Auth user ID
        Uid: String,
        name: String,
        FirstName: String,
        email: String,
        Email: {
            type: [new Schema({ Type: String, Value: String }, { _id: false })],
            default: undefined,
        },
        phase: String,
        Provider: String,
        RegistrationProvider: String,
        Identities: Schema.Types.Mixed,
        childId: String,
        stepGoal: { type: Number, min: 1 },
    },
    { collection: 'userProfiles', timestamps: true, versionKey: false }
);

export const UserProfileModel = defineModel<UserProfileDocument>('UserProfile', schema);
