// src/models/notification-registration.ts
import { Schema } from 'mongoose';
import type { NotificationRegistration } from '@/services/notification-registry-service';
import { defineModel, stringId, type Stored } from './shared';

export type NotificationRegistrationDocument = Stored<NotificationRegistration>;

const schema = new Schema<NotificationRegistrationDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        expoNotificationId: { type: String, required: true },
        sourceType: { type: String, enum: ['medicine', 'child_vaccine', 'appointment'], required: true },
        sourceId: { type: String, required: true },
        title: { type: String, required: true },
        body: { type: String, required: true },
        data: Schema.Types.Mixed,
        trigger: { type: Schema.Types.Mixed, required: true },
        scheduledAt: { type: String, required: true },
        repeats: { type: Boolean, default: false },
        status: { type: String, enum: ['active', 'cancelled', 'delivered'], default: 'active' },
        deviceId: { type: String, required: true },
    },
    { collection: 'notification_registrations', timestamps: true, versionKey: false, minimize: false }
);

schema.index({ userId: 1, createdAt: -1 });

export const NotificationRegistrationModel = defineModel<NotificationRegistrationDocument>('NotificationRegistration', schema);
