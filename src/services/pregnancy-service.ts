import { connectToDatabase } from '@/lib/mongodb';
import { PregnancyModel, type PregnancyDocument } from '@/models/pregnancy';

export type PregnancyStatus = 'active' | 'completed' | 'miscarried';
export type CalculationMethod = 'lmp' | 'dueDate';
export type PregnancyType = 'singleton' | 'twins' | 'triplets' | 'other';

export interface PregnancyRecord {
    id: string;
    userId: string;
    calculationMethod: CalculationMethod;
    dueDate: string;
    lmpDate?: string;
    cycleLengthDays?: number;
    babyNickname?: string;
    pregnancyType: PregnancyType;
    status: PregnancyStatus;
    createdAt: string;
    updatedAt: string;
}

interface CreatePregnancyInput {
    userId: string;
    dueDate: Date;
    calculationMethod?: CalculationMethod;
    lmpDate?: Date;
    cycleLengthDays?: number;
    babyNickname?: string;
    pregnancyType?: PregnancyType;
}

interface UpdatePregnancyInput {
    babyNickname?: string;
    dueDate?: Date;
    status?: PregnancyStatus;
}

function toPregnancyRecord(doc: PregnancyDocument): PregnancyRecord {
    return {
        id: doc._id,
        userId: doc.userId,
        calculationMethod: doc.calculationMethod,
        dueDate: doc.dueDate.toISOString(),
        lmpDate: doc.lmpDate?.toISOString(),
        cycleLengthDays: doc.cycleLengthDays ?? undefined,
        babyNickname: doc.babyNickname ?? undefined,
        pregnancyType: doc.pregnancyType,
        status: doc.status,
        createdAt: doc.createdAt?.toISOString(),
        updatedAt: doc.updatedAt?.toISOString(),
    };
}

export async function createPregnancy(input: CreatePregnancyInput): Promise<string> {
    try {
        await connectToDatabase();
        const created = await PregnancyModel.create({
            ...input,
            calculationMethod: input.calculationMethod ?? 'lmp',
        });

        return created._id;
    } catch (e) {
        console.error('Error creating pregnancy:', e);
        throw new Error('Could not create pregnancy record.', { cause: e });
    }
}

export async function getPregnancy(pregnancyId: string): Promise<PregnancyRecord | null> {
    if (!pregnancyId) return null;

    try {
        await connectToDatabase();
        const doc = await PregnancyModel.findById(pregnancyId).lean();
        return doc ? toPregnancyRecord(doc) : null;
    } catch (e) {
        console.error('Error fetching pregnancy:', e);
        throw new Error('Could not fetch pregnancy record.', { cause: e });
    }
}

export async function getActivePregnancyByUserId(userId: string): Promise<PregnancyRecord | null> {
    try {
        await connectToDatabase();
        const doc = await PregnancyModel.findOne({ userId, status: 'active' }).lean();
        return doc ? toPregnancyRecord(doc) : null;
    } catch (e) {
        console.error('Error querying active pregnancy:', e);
        throw new Error('Could not query active pregnancy.', { cause: e });
    }
}

export async function updatePregnancy(pregnancyId: string, input: UpdatePregnancyInput): Promise<PregnancyRecord> {
    try {
        await connectToDatabase();
        const { babyNickname, dueDate, status } = input;
        const updated = await PregnancyModel.findOneAndUpdate(
            { _id: pregnancyId },
            { $set: { babyNickname, dueDate, status } }, // Mongoose leaves out undefined values
            { returnDocument: 'after' }
        ).lean();

        if (!updated) throw new Error('Pregnancy record not found.');
        return toPregnancyRecord(updated);
    } catch (e) {
        console.error('Error updating pregnancy:', e);
        throw new Error('Could not update pregnancy record.', { cause: e });
    }
}
