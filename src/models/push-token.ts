// src/models/push-token.ts
import { Schema } from 'mongoose';
import { defineModel, stringId } from './shared';

export type PushTokenDocument = {
    _id: string;
    userId: string;
    expoPushToken: string;
    deviceManufacturer?: string;
    deviceModelName?: string;
    createdAt: Date;
    updatedAt: Date;
};

const schema = new Schema<PushTokenDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        expoPushToken: { type: String, required: true },
        deviceManufacturer: String,
        deviceModelName: String,
    },
    { collection: 'pushTokens', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, expoPushToken: 1 }, { unique: true });

export const PushTokenModel = defineModel<PushTokenDocument>('PushToken', schema);
