// src/services/push-token-service.ts
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { PushTokenModel } from '@/models/push-token';
import { UserModel } from '@/models/user';

export interface PushTokenWithPhase {
  userId: string;
  expoPushToken: string;
  phase?: string;
  userName?: string;
  userEmail?: string;
}

interface PushTokenData {
  userId: string;
  expoPushToken: string;
}

/**
 * Fetches all push tokens
 */
export async function getAllPushTokens(): Promise<PushTokenData[]> {
  await connectToDatabase();
  const tokens = await PushTokenModel.find().lean();
  return tokens.map(({ userId, expoPushToken }) => ({ userId, expoPushToken }));
}

/**
 * Fetches push tokens for specific user IDs
 */
export async function getPushTokensByUserIds(userIds: string[]): Promise<PushTokenData[]> {
  if (userIds.length === 0) {
    return [];
  }

  await connectToDatabase();
  const tokens = await PushTokenModel.find({ userId: mongoose.trusted({ $in: userIds }) }).lean();
  return tokens.map(({ userId, expoPushToken }) => ({ userId, expoPushToken }));
}

/**
 * Fetches user data for given user IDs
 */
export async function getUsersByIds(userIds: string[]): Promise<Map<string, { phase?: string; name?: string; email?: string }>> {
  if (userIds.length === 0) {
    return new Map();
  }

  await connectToDatabase();
  const users = await UserModel.find({ _id: mongoose.trusted({ $in: userIds }) })
    .select('phase name email')
    .lean();

  return new Map(
    users.map((user) => [user._id.toString(), { phase: user.phase, name: user.name, email: user.email }])
  );
}

/**
 * Fetches user IDs filtered by phase
 */
export async function getUserIdsByPhase(phase: string): Promise<{ id: string; name?: string; email?: string }[]> {
  await connectToDatabase();
  const users = await UserModel.find({ phase }).select('name email').lean();
  return users.map((user) => ({ id: user._id.toString(), name: user.name, email: user.email }));
}

/**
 * Fetches push tokens with user phase data, optionally filtered by phase
 */
export async function getPushTokensWithUserData(phaseFilter?: string | null): Promise<PushTokenWithPhase[]> {
  // If phase filter is provided, first get the matching users, then get their tokens
  if (phaseFilter) {
    const usersWithPhase = await getUserIdsByPhase(phaseFilter);
    
    if (usersWithPhase.length === 0) {
      return [];
    }

    const userIds = usersWithPhase.map((u) => u.id);
    const userMap = new Map(usersWithPhase.map((u) => [u.id, { name: u.name, email: u.email }]));
    
    const pushTokensData = await getPushTokensByUserIds(userIds);

    return pushTokensData.map((token) => {
      const userData = userMap.get(token.userId);
      return {
        userId: token.userId,
        expoPushToken: token.expoPushToken,
        phase: phaseFilter,
        userName: userData?.name,
        userEmail: userData?.email,
      };
    });
  }

  // No phase filter - get all push tokens and enrich with user data
  const pushTokensData = await getAllPushTokens();
  
  if (pushTokensData.length === 0) {
    return [];
  }

  const userIds = [...new Set(pushTokensData.map((t) => t.userId))];
  const userMap = await getUsersByIds(userIds);

  return pushTokensData.map((token) => {
    const userData = userMap.get(token.userId);
    return {
      userId: token.userId,
      expoPushToken: token.expoPushToken,
      phase: userData?.phase,
      userName: userData?.name,
      userEmail: userData?.email,
    };
  });
}
