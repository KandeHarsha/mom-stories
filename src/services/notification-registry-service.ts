// src/services/notification-registry-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { NotificationRegistrationModel } from '@/models/notification-registration';

export type NotificationSourceType = 'medicine' | 'child_vaccine' | 'appointment';
export type NotificationStatus = 'active' | 'cancelled' | 'delivered';

export const VALID_SOURCE_TYPES: NotificationSourceType[] = ['medicine', 'child_vaccine', 'appointment'];
export const VALID_STATUSES: NotificationStatus[] = ['active', 'cancelled', 'delivered'];

export interface NotificationTrigger {
    hour?: number;
    minute?: number;
    repeats?: boolean;
    [key: string]: unknown;
}

export interface NotificationRegistration {
    id: string;
    userId: string;
    expoNotificationId: string;
    sourceType: NotificationSourceType;
    sourceId: string;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    trigger: NotificationTrigger;
    scheduledAt: string;
    repeats: boolean;
    status: NotificationStatus;
    deviceId: string;
    createdAt?: string;
    updatedAt?: string;
}

export async function addNotificationRegistration(
    registration: Omit<NotificationRegistration, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
    try {
        await connectToDatabase();
        const created = await NotificationRegistrationModel.create(registration);
        return created._id;
    } catch (e) {
        console.error('Error adding notification registration:', e);
        throw new Error('Could not save notification registration.', { cause: e });
    }
}

export async function getNotificationRegistrations(userId: string): Promise<NotificationRegistration[]> {
    try {
        await connectToDatabase();
        const docs = await NotificationRegistrationModel.find({ userId }).sort({ createdAt: -1 }).lean();
        return docs.map(({ _id, createdAt, updatedAt, ...data }) => ({
            id: _id,
            ...data,
            createdAt: createdAt?.toISOString(),
            updatedAt: updatedAt?.toISOString(),
        }));
    } catch (e) {
        console.error('Error getting notification registrations:', e);
        throw new Error('Could not retrieve notification registrations.', { cause: e });
    }
}

export async function updateNotificationRegistration(
    registrationId: string,
    userId: string,
    updates: Partial<Pick<NotificationRegistration, 'expoNotificationId' | 'title' | 'body' | 'data' | 'trigger' | 'scheduledAt' | 'repeats' | 'status' | 'deviceId'>>
): Promise<void> {
    try {
        await connectToDatabase();
        const existing = await NotificationRegistrationModel.findById(registrationId).select('userId').lean();

        if (!existing) {
            throw new Error('Notification registration not found.');
        }

        if (existing.userId !== userId) {
            throw new Error('Unauthorized access to notification registration.');
        }

        await NotificationRegistrationModel.updateOne({ _id: registrationId, userId }, { $set: updates });
    } catch (e) {
        console.error('Error updating notification registration:', e);
        if (e instanceof Error) throw e;
        throw new Error('Could not update notification registration.', { cause: e });
    }
}
