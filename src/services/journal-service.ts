// src/services/journal-service.ts
import { randomUUID } from 'crypto';
import { getStorageBucket, type UserStorageFolder } from '@/lib/firebase-admin';
import { connectToDatabase } from '@/lib/mongodb';
import { JournalEntryModel } from '@/models/journal-entry';

export interface JournalEntry {
    id: string;
    userId: string;
    title: string;
    content: string;
    createdAt: any; // Human-readable on read, e.g. "Yesterday"
    updatedAt?: any;
    imageUrl?: string;
    voiceNoteUrl?: string;
    category?: string;
    tags?: string[];
}

export async function addJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt' | 'voiceNoteUrl'> & { voiceNoteUrl?: string }) {
    try {
        await connectToDatabase();
        const created = await JournalEntryModel.create(entry);
        return created._id;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw new Error('Could not save journal entry.', { cause: e });
    }
}

export async function updateJournalEntry(entryId: string, userId: string, data: Partial<Pick<JournalEntry, 'title' | 'content' | 'category' | 'tags'>>): Promise<void> {
    try {
        await connectToDatabase();
        const result = await JournalEntryModel.updateOne({ _id: entryId, userId }, { $set: data });

        if (result.matchedCount === 0) {
            throw new Error("Unauthorized or entry not found.");
        }
    } catch (e) {
        console.error("Error updating document: ", e);
        throw new Error('Could not update journal entry.', { cause: e });
    }
}

export async function deleteJournalEntry(entryId: string, userId: string): Promise<void> {
    try {
        await connectToDatabase();
        const result = await JournalEntryModel.deleteOne({ _id: entryId, userId });

        if (result.deletedCount === 0) {
            throw new Error("Unauthorized or entry not found.");
        }
    } catch (e) {
        console.error("Error deleting document: ", e);
        throw new Error('Could not delete journal entry.', { cause: e });
    }
}

function getFileExtension(mimeType: string): string {
    const parts = mimeType.split('/');
    return parts[parts.length - 1];
}

export async function uploadFileAndGetURL(file: File | ArrayBuffer, userId: string, folder: UserStorageFolder): Promise<string> {
    if (!file) {
        throw new Error("No file data provided.");
    }

    const contentType = file instanceof File ? file.type : (file as any).type;
    if (!contentType) {
        throw new Error("Could not determine file type.");
    }
    
    // Generate a unique filename to avoid issues with iPhone uploads providing generic names
    const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${getFileExtension(contentType)}`;

    const path = `${folder}/${userId}/${uniqueFileName}`;

    try {
        const bucket = getStorageBucket();
        const data = Buffer.from(file instanceof File ? await file.arrayBuffer() : file);

        // The token makes this the same kind of unguessable download link Firebase issues,
        // which works without opening the Storage rules.
        const downloadToken = randomUUID();
        await bucket.file(path).save(data, {
            resumable: false,
            metadata: {
                contentType,
                metadata: { firebaseStorageDownloadTokens: downloadToken },
            },
        });

        return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media&token=${downloadToken}`;
    } catch (e) {
        console.error("Error uploading file: ", e);
        throw new Error("Could not upload file.", { cause: e });
    }
}


export async function getJournalEntries(userId: string): Promise<JournalEntry[]> {
    try {
        await connectToDatabase();
        const docs = await JournalEntryModel.find({ userId }).sort({ createdAt: -1 }).lean();

        return docs.map(({ _id, createdAt, ...data }) => {
            // Simple date formatting, can be improved with a library like date-fns
            const now = new Date();
            const diffDays = Math.round((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
            let dateStr = `${diffDays} days ago`;
            if (diffDays === 0) dateStr = 'Today';
            if (diffDays === 1) dateStr = 'Yesterday';

            return { ...data, id: _id, createdAt: dateStr };
        });
    } catch (e) {
        console.error("Error getting documents: ", e);
        throw new Error('Could not fetch journal entries.', { cause: e });
    }
}
