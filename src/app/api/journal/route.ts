// src/app/api/journal/route.ts
import { NextResponse } from 'next/server';
import { getJournalEntries, addJournalEntry, uploadFileAndGetURL } from '@/services/journal-service';
import { auth } from "@/lib/auth";
import { reportError } from '@/lib/report-error';

// Get all entries
export async function GET(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return new Response("Unauthorized", { status: 401 });
        }

        const entries = await getJournalEntries(session.user.id);
        return new NextResponse(JSON.stringify(entries), { status: 200 });
    } catch (error) {
        console.error('Get Journal Entries Error:', error);
        reportError(error, { status: 500 });
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return new NextResponse(JSON.stringify({ error: 'Failed to fetch journal entries.', details: errorMessage }), { status: 500 });
    }
}

// Create a new entry
export async function POST(request: Request) {
    try {
         const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return new Response("Unauthorized", { status: 401 });
        }

        
        const userId = session.user.id

        const formData = await request.formData();
        const title = formData.get('title') as string;
        const content = formData.get('content') as string;
        const imageFile = formData.get('picture') as File | null;
        const voiceNoteFile = formData.get('voiceNote') as File | null;
        const category = formData.get('category') as string | null;
        const tagsString = formData.get('tags') as string | null;
        
        if(!title || !content) {
             return new NextResponse(JSON.stringify({ error: 'Title and content are required.' }), { status: 400 });
        }

        const dataToSave: {
            title: string;
            content: string;
            userId: string;
            imageUrl?: string;
            voiceNoteUrl?: string;
            category?: string;
            tags?: string[];
        } = {
            title,
            content,
            userId: userId,
        };

        if (category) {
            dataToSave.category = category;
        }

        if (tagsString) {
            try {
                const parsedTags = JSON.parse(tagsString);
                if (Array.isArray(parsedTags)) {
                    dataToSave.tags = parsedTags;
                }
            } catch (e) {
                // If tags is not valid JSON, ignore it
                console.warn('Invalid tags format:', e);
            }
        }

        if (imageFile && imageFile.size > 0) {
             dataToSave.imageUrl = await uploadFileAndGetURL(imageFile, userId, 'journal-images');
        }

        if (voiceNoteFile && voiceNoteFile.size > 0) {
            dataToSave.voiceNoteUrl = await uploadFileAndGetURL(voiceNoteFile, userId, 'journal-voice-notes');
        }
        
        const newEntryId = await addJournalEntry(dataToSave);

        return new NextResponse(JSON.stringify({ 
            success: true, 
            id: newEntryId, 
            title, 
            content, 
            voiceNoteUrl: dataToSave.voiceNoteUrl || null, 
            imageUrl: dataToSave.imageUrl || null,
            category: dataToSave.category || null,
            tags: dataToSave.tags || null
        }), { status: 201 });

    } catch (error) {
        console.error('Create Journal Entry Error:', error);
        reportError(error, { status: 500 });
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return new NextResponse(JSON.stringify({ error: 'Failed to save journal entry.', details: errorMessage }), { status: 500 });
    }
}
