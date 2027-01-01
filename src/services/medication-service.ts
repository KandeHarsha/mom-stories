// src/services/medication-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { MedicationModel, type MedicationDocument } from '@/models/medication';

export type MedicationType = 'tablet' | 'tonic' | 'powder' | 'drops';
export type MedicationFrequency = 'daily' | 'weekly';

export interface ReminderTime {
    hour: number;   // 0–23
    minute: number; // 0–59
}

export interface Medication {
    id: string;
    userId: string;
    title: string;
    frequency?: MedicationFrequency;
    dosage?: string;
    type?: MedicationType;
    reminderTime?: ReminderTime;
    weekday?: number;         // 1 (Sun) – 7 (Sat), applicable when frequency = 'weekly'
    notificationId?: string;  // opaque ID for push notification scheduling
    createdAt?: string;
    updatedAt?: string;
}

function toMedication(doc: MedicationDocument): Medication {
    return {
        id: doc._id,
        userId: doc.userId,
        title: doc.title,
        frequency: doc.frequency,
        dosage: doc.dosage,
        type: doc.type,
        reminderTime: doc.reminderTime,
        weekday: doc.weekday,
        notificationId: doc.notificationId,
        createdAt: doc.createdAt?.toISOString(),
        updatedAt: doc.updatedAt?.toISOString(),
    };
}

export const VALID_MEDICATION_TYPES: MedicationType[] = ['tablet', 'tonic', 'powder', 'drops'];
export const VALID_FREQUENCIES: MedicationFrequency[] = ['daily', 'weekly'];

export function isValidMedicationType(type: string): type is MedicationType {
    return VALID_MEDICATION_TYPES.includes(type as MedicationType);
}

export function isValidFrequency(frequency: string): frequency is MedicationFrequency {
    return VALID_FREQUENCIES.includes(frequency as MedicationFrequency);
}

export async function addMedication(medication: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
        await connectToDatabase();
        const created = await MedicationModel.create(medication);
        return created._id;
    } catch (e) {
        console.error("Error adding medication: ", e);
        throw new Error('Could not save medication.', { cause: e });
    }
}

export async function getMedications(userId: string): Promise<Medication[]> {
    try {
        await connectToDatabase();
        const docs = await MedicationModel.find({ userId }).sort({ createdAt: -1 }).lean();
        return docs.map(toMedication);
    } catch (e) {
        console.error("Error getting medications: ", e);
        throw new Error('Could not retrieve medications.', { cause: e });
    }
}

export async function getMedicationById(medicationId: string, userId: string): Promise<Medication | null> {
    try {
        await connectToDatabase();
        const doc = await MedicationModel.findById(medicationId).lean();

        if (!doc) {
            return null;
        }

        if (doc.userId !== userId) {
            throw new Error("Unauthorized access to medication.");
        }

        return toMedication(doc);
    } catch (e) {
        console.error("Error getting medication: ", e);
        throw e;
    }
}

export async function updateMedication(
    medicationId: string,
    userId: string,
    data: Partial<Pick<Medication, 'title' | 'frequency' | 'dosage' | 'type' | 'reminderTime' | 'weekday' | 'notificationId'>>
): Promise<void> {
    try {
        await connectToDatabase();
        const result = await MedicationModel.updateOne({ _id: medicationId, userId }, { $set: data });

        if (result.matchedCount === 0) {
            throw new Error("Unauthorized or medication not found.");
        }
    } catch (e) {
        console.error("Error updating medication: ", e);
        throw e;
    }
}

export async function deleteMedication(medicationId: string, userId: string): Promise<void> {
    try {
        await connectToDatabase();
        const result = await MedicationModel.deleteOne({ _id: medicationId, userId });

        if (result.deletedCount === 0) {
            throw new Error("Unauthorized or medication not found.");
        }
    } catch (e) {
        console.error("Error deleting medication: ", e);
        throw new Error('Could not delete medication.', { cause: e });
    }
}
