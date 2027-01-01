
// src/services/user-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { UserProfileModel } from '@/models/user-profile';

export interface UserProfile {
    id: string;
    // name: string;
    email: string;
    phase?: 'preparation' | 'pregnancy' | 'fourth_trimester' | 'beyond' | '';
    updatedAt: any;
    createdAt: any;
    Uid: string;
    FirstName?: string;
    Email: { Type: string, Value: string }[];
    // Company: 'preparation' | 'pregnancy' | 'fourth_trimester' | 'beyond' | '';
    Provider?: string;
    RegistrationProvider?: string;
    Identities?: any
    childId?: string;
}

export async function createUserProfile(userId: string, data: Partial<UserProfile>) {
    try {
        await connectToDatabase();
        await UserProfileModel.updateOne({ _id: userId }, { $set: data }, { upsert: true });
    } catch (e) {
        console.error("Error creating user profile: ", e);
        throw new Error('Could not create user profile.', { cause: e });
    }
}


export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    if (!userId) return null;
    
    try {
        await connectToDatabase();
        const profile = await UserProfileModel.findById(userId).lean();

        if (profile) {
            const { _id, createdAt, updatedAt, ...data } = profile;
            return {
                id: _id,
                ...data,
                updatedAt: (updatedAt ?? new Date()).toISOString(),
                createdAt: (createdAt ?? new Date()).toISOString(),
            } as UserProfile;
        } else {
            console.log(`No profile found for user ${userId}, creating one.`);
            // This part might need to be adjusted based on where you get the initial name/email
            // For now, it will create a placeholder.
            const defaultProfile = { 
                FirstName: 'New User',
                Email: [{Type: "Primary", Value: "xxxxxx@yyy.com"}],
            };
            await UserProfileModel.create({ _id: userId, ...defaultProfile });
            return { Uid: userId, ...defaultProfile, updatedAt: new Date().toISOString(), createdAt: new Date().toISOString() } as UserProfile;
        }
    } catch (e) {
        console.error("Error getting user profile: ", e);
        throw new Error('Could not fetch user profile.', { cause: e });
    }
}

export async function updateUserProfile(userId: string, data: Partial<Omit<UserProfile, 'id' | 'Uid' | 'Email'>>) {
    try {
        await connectToDatabase();
        await UserProfileModel.updateOne({ _id: userId }, { $set: data }, { upsert: true });
    } catch (e) {
        console.error("Error updating user profile: ", e);
        throw new Error('Could not update user profile.', { cause: e });
    }
}
