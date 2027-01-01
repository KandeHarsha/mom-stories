// src/services/ai-support-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { toSerializedTimestamp, type SerializedTimestamp } from '@/lib/timestamp';
import { AIMessageModel, type AIMessageDocument } from '@/models/ai-message';
import { AIMessageReportModel, type AIMessageReportReason } from '@/models/ai-message-report';
import { AISessionModel, type AISessionDocument } from '@/models/ai-session';

/**
 * Type definitions for AI Support
 */
export interface MessageMetadata {
  model?: string;
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
  thoughtsTokenCount?: number;
}

export interface AISession {
  id: string;
  userId: string;
  title: string;
  createdAt: SerializedTimestamp;
  updatedAt: SerializedTimestamp;
}

export interface AIMessage {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  role: 'user' | 'model' | 'system';
  metadata?: MessageMetadata;
  isSaved: boolean;
  createdAt: SerializedTimestamp;
}

function toSession({ _id, createdAt, updatedAt, ...data }: AISessionDocument): AISession {
  return {
    id: _id,
    ...data,
    createdAt: toSerializedTimestamp(createdAt),
    updatedAt: toSerializedTimestamp(updatedAt),
  };
}

function toMessage({ _id, createdAt, updatedAt, ...data }: AIMessageDocument): AIMessage {
  return { id: _id, ...data, createdAt: toSerializedTimestamp(createdAt) };
}

/**
 * Create a new AI support session
 */
export async function createSession(userId: string, title: string): Promise<string> {
  try {
    await connectToDatabase();
    const created = await AISessionModel.create({ userId, title });
    return created._id;
  } catch (error) {
    console.error("Error creating AI session: ", error);
    throw new Error('Could not create AI session.', { cause: error });
  }
}

/**
 * Update session's updatedAt timestamp
 */
export async function updateSession(sessionId: string): Promise<void> {
  try {
    await connectToDatabase();
    const result = await AISessionModel.updateOne({ _id: sessionId }, { $set: { updatedAt: new Date() } });

    if (result.matchedCount === 0) {
      throw new Error('Session not found.');
    }
  } catch (error) {
    console.error("Error updating session: ", error);
    throw new Error('Could not update session.', { cause: error });
  }
}

/**
 * Get a session by ID and verify ownership
 */
export async function getSessionById(sessionId: string, userId: string): Promise<AISession | null> {
  try {
    await connectToDatabase();
    const session = await AISessionModel.findById(sessionId).lean();

    if (!session) {
      return null;
    }

    // Verify ownership
    if (session.userId !== userId) {
      throw new Error('Unauthorized access to session.');
    }

    return toSession(session);
  } catch (error) {
    console.error("Error fetching session: ", error);
    throw error;
  }
}

/**
 * Check that a session exists and belongs to the user
 */
export async function isSessionOwner(sessionId: string, userId: string): Promise<boolean> {
  await connectToDatabase();
  return (await AISessionModel.exists({ _id: sessionId, userId })) !== null;
}

/**
 * Create a new message in a session
 */
export async function createMessage(
  sessionId: string,
  userId: string,
  content: string,
  role: 'user' | 'model' | 'system',
  metadata?: MessageMetadata
): Promise<string> {
  try {
    await connectToDatabase();
    const created = await AIMessageModel.create({
      sessionId,
      userId,
      content,
      role,
      metadata: metadata ?? {},
    });
    return created._id;
  } catch (error) {
    console.error("Error creating message: ", error);
    throw new Error('Could not create message.', { cause: error });
  }
}

/**
 * Get all sessions for a user ordered by most recently updated
 */
export async function getSessions(userId: string): Promise<AISession[]> {
  try {
    await connectToDatabase();
    const sessions = await AISessionModel.find({ userId }).sort({ updatedAt: -1 }).lean();
    return sessions.map(toSession);
  } catch (error) {
    console.error("Error fetching sessions: ", error);
    throw new Error('Could not fetch sessions.', { cause: error });
  }
}

/**
 * Get all messages for a session ordered by creation time
 */
export async function getMessagesBySession(sessionId: string): Promise<AIMessage[]> {
  try {
    await connectToDatabase();
    const messages = await AIMessageModel.find({ sessionId }).sort({ createdAt: 1 }).lean();
    return messages.map(toMessage);
  } catch (error) {
    console.error("Error fetching messages: ", error);
    throw new Error('Could not fetch messages.', { cause: error });
  }
}

/**
 * Update a message's isSaved status
 */
export async function updateMessageSaveStatus(
  messageId: string,
  userId: string,
  isSaved: boolean
): Promise<void> {
  try {
    await connectToDatabase();
    const result = await AIMessageModel.updateOne({ _id: messageId, userId }, { $set: { isSaved } });

    if (result.matchedCount === 0) {
      throw new Error('Unauthorized or message not found.');
    }
  } catch (error) {
    console.error("Error updating message save status: ", error);
    throw error;
  }
}

/**
 * Report one of the user's AI responses. Keeps a copy of the text for review.
 * Returns false if the user has no such AI response. Reporting again updates the report.
 */
export async function reportMessage(
  messageId: string,
  userId: string,
  reason: AIMessageReportReason
): Promise<boolean> {
  await connectToDatabase();
  const message = await AIMessageModel.findOne({ _id: messageId, userId, role: 'model' }).lean();

  if (!message) {
    return false;
  }

  await AIMessageReportModel.updateOne(
    { messageId, userId },
    { $set: { reason, content: message.content, status: 'submitted' } },
    { upsert: true }
  );
  return true;
}

/**
 * Get all saved messages for a user ordered by creation time (newest first)
 */
export async function getSavedMessages(userId: string): Promise<AIMessage[]> {
  try {
    await connectToDatabase();
    const messages = await AIMessageModel.find({ userId, isSaved: true }).sort({ createdAt: -1 }).lean();
    return messages.map(toMessage);
  } catch (error) {
    console.error("Error fetching saved messages: ", error);
    throw new Error('Could not fetch saved messages.', { cause: error });
  }
}
