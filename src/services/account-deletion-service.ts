// src/services/account-deletion-service.ts
import type { Model } from 'mongoose';
import { getStorageBucket } from '@/lib/firebase-admin';
import { connectToDatabase } from '@/lib/mongodb';
import { AIMessageModel } from '@/models/ai-message';
import { AIMessageReportModel } from '@/models/ai-message-report';
import { AISessionModel } from '@/models/ai-session';
import { AppointmentModel } from '@/models/appointment';
import { ChildModel } from '@/models/child';
import { CustomerSupportTicketModel } from '@/models/customer-support-ticket';
import { FitnessDataModel } from '@/models/fitness-data';
import { JournalEntryModel } from '@/models/journal-entry';
import { MedicationModel } from '@/models/medication';
import { NotificationRegistrationModel } from '@/models/notification-registration';
import { PregnancyModel } from '@/models/pregnancy';
import { PushTokenModel } from '@/models/push-token';
import { UserProfileModel } from '@/models/user-profile';
import { UserVaccinationStatusModel } from '@/models/user-vaccination-status';
import { reportError } from '@/lib/report-error';

// Every collection that holds user data, with the field that stores the owner's user ID.
const USER_KEYED_MODELS: { model: Model<any>; field: string }[] = [
    { model: ChildModel, field: 'parentId' },
    { model: JournalEntryModel, field: 'userId' },
    { model: MedicationModel, field: 'userId' },
    { model: UserVaccinationStatusModel, field: 'userId' },
    { model: AppointmentModel, field: 'userId' },
    { model: PregnancyModel, field: 'userId' },
    { model: PushTokenModel, field: 'userId' },
    { model: AISessionModel, field: 'userId' },
    { model: AIMessageModel, field: 'userId' },
    { model: AIMessageReportModel, field: 'userId' },
    { model: NotificationRegistrationModel, field: 'userId' },
    { model: CustomerSupportTicketModel, field: 'userId' },
    { model: FitnessDataModel, field: 'userId' },
    { model: UserProfileModel, field: '_id' },
];

// Firebase Storage folders that hold per-user uploads.
const USER_STORAGE_FOLDERS = ['journal-images', 'journal-voice-notes', 'vaccination-tags'];

async function deleteStorageFolder(path: string): Promise<void> {
    // The trailing slash keeps this from matching another user's ID that starts the same way.
    await getStorageBucket().deleteFiles({ prefix: `${path}/` });
}

/**
 * Purges all database records and Storage files owned by a user ahead of account deletion.
 * Each collection/folder is purged independently — a failure in one does not block the
 * others, since leaving some orphaned data is preferable to leaving the account stuck
 * and undeletable.
 */
export async function purgeUserData(userId: string): Promise<void> {
    for (const { model, field } of USER_KEYED_MODELS) {
        try {
            await connectToDatabase();
            await model.deleteMany({ [field]: userId });
        } catch (e) {
            console.error(`Error purging '${model.collection.name}' for user ${userId}:`, e);
            reportError(e, { operation: `purge ${model.collection.name}` });
        }
    }

    for (const folder of USER_STORAGE_FOLDERS) {
        try {
            await deleteStorageFolder(`${folder}/${userId}`);
        } catch (e) {
            console.error(`Error purging storage folder '${folder}/${userId}':`, e);
            reportError(e, { operation: `purge ${folder} files` });
        }
    }
}
