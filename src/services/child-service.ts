// src/services/child-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { ChildModel } from '@/models/child';
import { reportError } from '@/lib/report-error';

export interface ChildProfile {
    id: string;
    parentId: string;
    name: string;
    birthday: string; // ISO date string
    gender: 'Male' | 'Female' | 'Other';
    height: { value: number; date: string }[];
    weight: { value: number; date: string }[];
    createdAt: string;
}

interface CreateChildProfileInput {
    parentId: string;
    name: string;
    birthday: Date;
    birthHeight: number;
    birthWeight: number;
    gender: 'Male' | 'Female' | 'Other';
}

function toIsoMeasurements(measurements: { value: number; date: Date }[]) {
    return [...measurements]
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .map(({ value, date }) => ({ value, date: date.toISOString() }));
}

export async function createChildProfile(input: CreateChildProfileInput): Promise<string> {
    try {
        await connectToDatabase();
        const created = await ChildModel.create({
            parentId: input.parentId,
            name: input.name,
            birthday: input.birthday,
            gender: input.gender,
            height: [{ value: input.birthHeight, date: input.birthday }],
            weight: [{ value: input.birthWeight, date: input.birthday }],
        });

        return created._id;
    } catch (e) {
        console.error("Error creating child profile: ", e);
        throw new Error('Could not create child profile.', { cause: e });
    }
}

export async function getChildProfile(childId: string): Promise<ChildProfile | null> {
    if (!childId) return null;
    
    try {
        await connectToDatabase();
        const child = await ChildModel.findById(childId).lean();

        if (!child) {
            console.warn(`No child profile found for ID ${childId}.`);
            return null;
        }

        return {
            id: child._id,
            parentId: child.parentId,
            name: child.name,
            gender: child.gender,
            birthday: child.birthday.toISOString(),
            createdAt: child.createdAt.toISOString(),
            height: toIsoMeasurements(child.height),
            weight: toIsoMeasurements(child.weight),
        };
    } catch (e) {
        console.error("Error getting child profile: ", e);
        throw new Error('Could not fetch child profile.', { cause: e });
    }
}

export async function addMeasurement(childId: string, measurement: { weight?: number; height?: number; date: Date }): Promise<void> {
    if (!childId) throw new Error('Child ID is required.');

    const { weight, height, date } = measurement;

    if (!weight && !height) {
        throw new Error('No new measurement data provided.');
    }

    try {
        await connectToDatabase();
        // $addToSet skips a measurement that is already recorded
        const result = await ChildModel.updateOne({ _id: childId }, {
            $addToSet: {
                ...(weight && { weight: { value: weight, date } }),
                ...(height && { height: { value: height, date } }),
            },
        });

        if (result.matchedCount === 0) {
            throw new Error('Child profile not found.');
        }
    } catch (e) {
        console.error("Error adding measurement: ", e);
        throw new Error('Could not add measurement.', { cause: e });
    }
}

// Function to get all child profiles for a parent
export async function getChildrenProfiles(childrenIds: string[]): Promise<ChildProfile[]> {
    const profiles: ChildProfile[] = [];
    
    for (const childId of childrenIds) {
        try {
            const profile = await getChildProfile(childId);
            if (profile) {
                profiles.push(profile);
            }
        } catch (error) {
            console.error(`Error fetching child profile ${childId}:`, error);
            reportError(error, { operation: 'fetch child profile' });
        }
    }
    
    return profiles;
}
