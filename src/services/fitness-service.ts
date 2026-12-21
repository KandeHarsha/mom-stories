// src/services/fitness-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { FitnessDataModel } from '@/models/fitness-data';
import { UserProfileModel } from '@/models/user-profile';

export const DEFAULT_STEP_GOAL = 7000;
export const MIN_STEP_GOAL = 1000;
export const MAX_STEP_GOAL = 100000;

export interface FitnessDataPoint {
    date: string; // 'YYYY-MM-DD'
    steps: number;
    stairsClimbed: number;
    caloriesBurned: number;
}

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidFitnessDataPoint(point: any): point is FitnessDataPoint {
    return (
        point &&
        typeof point.date === 'string' &&
        DATE_KEY_REGEX.test(point.date) &&
        typeof point.steps === 'number' && point.steps >= 0 &&
        typeof point.stairsClimbed === 'number' && point.stairsClimbed >= 0 &&
        typeof point.caloriesBurned === 'number' && point.caloriesBurned >= 0
    );
}

export async function upsertFitnessData(userId: string, points: FitnessDataPoint[]): Promise<void> {
    if (points.length === 0) return;

    await connectToDatabase();
    await FitnessDataModel.bulkWrite(points.map(({ date, steps, stairsClimbed, caloriesBurned }) => ({
        updateOne: {
            filter: { userId, date },
            update: { $set: { steps, stairsClimbed, caloriesBurned } },
            upsert: true,
        },
    })));
}

export async function getFitnessHistory(userId: string, days: number): Promise<FitnessDataPoint[]> {
    await connectToDatabase();
    const docs = await FitnessDataModel.find({ userId }).sort({ date: -1 }).limit(days).lean();

    // Return oldest → newest to match the mobile client's expected ordering.
    return docs
        .map(({ date, steps, stairsClimbed, caloriesBurned }) => ({ date, steps, stairsClimbed, caloriesBurned }))
        .reverse();
}

export async function getStepGoal(userId: string): Promise<number> {
    await connectToDatabase();
    const profile = await UserProfileModel.findById(userId).select('stepGoal').lean();
    return profile?.stepGoal && profile.stepGoal > 0 ? profile.stepGoal : DEFAULT_STEP_GOAL;
}

export async function setStepGoal(userId: string, stepGoal: number): Promise<void> {
    await connectToDatabase();
    await UserProfileModel.updateOne({ _id: userId }, { $set: { stepGoal } }, { upsert: true });
}
