// src/app/api/ai-support/message/[messageId]/report/route.ts
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { AI_MESSAGE_REPORT_REASONS } from '@/models/ai-message-report';
import { reportMessage } from '@/services/ai-support-service';
import { reportError } from '@/lib/report-error';

const reportSchema = z.object({ reason: z.enum(AI_MESSAGE_REPORT_REASONS) });

// Report an AI response as harmful, offensive or inaccurate
export async function POST(request: Request, { params }: { params: Promise<{ messageId: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messageId } = await params;
    const parsed = reportSchema.safeParse(await request.json().catch(() => null));

    if (!parsed.success) {
      return NextResponse.json({ error: 'A valid reason is required.' }, { status: 400 });
    }

    const reported = await reportMessage(messageId, session.user.id, parsed.data.reason);

    if (!reported) {
      return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Report AI Message Error:', error);
    reportError(error, { status: 500 });
    return NextResponse.json({ error: 'Failed to report message.' }, { status: 500 });
  }
}
