// src/app/api/journal/[entryId]/route.ts
import { NextResponse } from 'next/server';
import { updateJournalEntry, deleteJournalEntry } from '@/services/journal-service';
import { auth } from '@/lib/auth';
import { reportError } from '@/lib/report-error';

// Update an entry
export async function PUT(request: Request, { params }: { params: { entryId: string } }) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return new Response("Unauthorized", { status: 401 });
        }

        
        const userId = session.user.id
        
        const entryId = params.entryId;
        if (!entryId) {
            return new NextResponse(JSON.stringify({ error: 'Entry ID is required.' }), { status: 400 });
        }
        
        const data = await request.json();

        const updateData: {
            title?: string;
            content?: string;
            category?: string;
            tags?: string[];
        } = {};

        if (data.title !== undefined) {
            updateData.title = data.title;
        }
        if (data.content !== undefined) {
            updateData.content = data.content;
        }
        if (data.category !== undefined) {
            updateData.category = data.category;
        }
        if (data.tags !== undefined) {
            updateData.tags = data.tags;
        }

        // Pass UID to ensure user can only update their own entry. This logic would be inside updateJournalEntry.
        await updateJournalEntry(entryId, userId, updateData);

        return new NextResponse(JSON.stringify({ success: true }), { status: 200 });

    } catch (error) {
        console.error('Update Journal Entry Error:', error);
        reportError(error, { status: 500 });
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return new NextResponse(JSON.stringify({ error: 'Failed to update journal entry.', details: errorMessage }), { status: 500 });
    }
}


// Delete an entry
export async function DELETE(request: Request, { params }: { params: { entryId: string } }) {
    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session) {
            return new Response("Unauthorized", { status: 401 });
        }

        
        const userId = session.user.id

        const entryId = params.entryId;
        if (!entryId) {
            return new NextResponse(JSON.stringify({ error: 'Entry ID is required.' }), { status: 400 });
        }

        // Pass UID to ensure user can only delete their own entry.
        await deleteJournalEntry(entryId, userId);

        return new NextResponse(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error('Delete Journal Entry Error:', error);
        reportError(error, { status: 500 });
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
        return new NextResponse(JSON.stringify({ error: 'Failed to delete journal entry.', details: errorMessage }), { status: 500 });
    }
}
