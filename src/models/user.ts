// src/models/user.ts
import { Schema, type Types } from 'mongoose';
import { defineModel } from './shared';

export interface UserDocument {
    _id: Types.ObjectId;
    name: string;
    email: string;
    emailVerified: boolean;
    image?: string | null;
    role?: string;
    banned?: boolean;
    banReason?: string | null;
    banExpires?: Date | null;
    phase: string;
    childrenIds?: string[];
    pregnancyId?: string | null;
    createdAt: Date;
    updatedAt: Date;
}

// Better Auth owns this collection: it creates users and keeps the timestamps. The model
// only lets our own code read users and set roles, so it never creates the collection or indexes.
const schema = new Schema<UserDocument>(
    {
        name: String,
        email: String,
        emailVerified: Boolean,
        image: String,
        role: String,
        banned: Boolean,
        banReason: String,
        banExpires: Date,
        phase: String,
        childrenIds: { type: [String], default: undefined },
        pregnancyId: String,
        createdAt: Date,
        updatedAt: Date,
    },
    { collection: 'user', versionKey: false, autoCreate: false, autoIndex: false }
);

export const UserModel = defineModel<UserDocument>('User', schema);
