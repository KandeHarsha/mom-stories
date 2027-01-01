// src/services/vaccination-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { UserVaccinationStatusModel } from '@/models/user-vaccination-status';
import { VaccineModel } from '@/models/vaccine';

export interface Vaccine {
    id: string;
    name: string;
    age: string;
    dose: string;
    description: string;
    order: number;
}

export interface UserVaccinationStatus {
    userId: string;
    vaccineId: string;
    status: 0 | 1; // 0 for pending, 1 for completed
    imageUrl?: string;
}

export interface MergedVaccination extends Vaccine {
    status: 0 | 1;
    imageUrl?: string;
}

// This would ideally be a one-time seeding script.
// For now, we'll use it to ensure the vaccines collection is populated.
const defaultVaccinationSchedule: Omit<Vaccine, 'id'>[] = [
    { order: 1, name: 'Hepatitis B (HepB)', age: 'Birth', dose: '1st', description: 'Protects against Hepatitis B, a liver disease that can be serious. The first shot is usually given within 24 hours of birth.' },
    { order: 2, name: 'Hepatitis B (HepB)', age: '1-2 months', dose: '2nd', description: 'The second dose of the Hepatitis B vaccine series, continuing protection.' },
    { order: 3, name: 'Rotavirus (RV)', age: '2 months', dose: '1st', description: 'Protects against rotavirus, which causes severe diarrhea, vomiting, fever, and abdominal pain, mostly in infants and young children.' },
    { order: 4, name: 'DTaP', age: '2 months', dose: '1st', description: 'Protects against Diphtheria, Tetanus, and Pertussis (whooping cough).' },
    { order: 5, name: 'Hib', age: '2 months', dose: '1st', description: 'Protects against Haemophilus influenzae type b, a type of bacteria that can cause serious illness, including meningitis and pneumonia.' },
    { order: 6, name: 'Pneumococcal (PCV13)', age: '2 months', dose: '1st', description: 'Protects against pneumococcal disease, which can lead to ear infections, pneumonia, and meningitis.' },
    { order: 7, name: 'Polio (IPV)', age: '2 months', dose: '1st', description: 'Protects against polio, a disabling and life-threatening disease caused by the poliovirus.' },
    { order: 8, name: 'Rotavirus (RV)', age: '4 months', dose: '2nd', description: 'Second dose to build immunity against rotavirus.' },
    { order: 9, name: 'DTaP', age: '4 months', dose: '2nd', description: 'Second dose of the DTaP series.' },
    { order: 10, name: 'Hib', age: '4 months', dose: '2nd', description: 'Second dose of the Hib series.' },
    { order: 11, name: 'Pneumococcal (PCV13)', age: '4 months', dose: '2nd', description: 'Second dose of the pneumococcal conjugate vaccine.' },
    { order: 12, name: 'Polio (IPV)', age: '4 months', dose: '2nd', description: 'Second dose of the inactivated poliovirus vaccine.' },
];

async function seedVaccines() {
    if (await VaccineModel.exists({})) return;

    console.log('Vaccines collection is empty, seeding...');
    // Upserts, so two requests seeding at the same time cannot create duplicates.
    await VaccineModel.bulkWrite(defaultVaccinationSchedule.map((vax) => ({
        updateOne: {
            filter: { _id: `${vax.name.toLowerCase().replace(/[^a-z0-9]/g, '')}${vax.dose.charAt(0)}` },
            update: { $set: vax },
            upsert: true,
        },
    })));
    console.log('Finished seeding vaccines.');
}


async function getAllVaccines(): Promise<Vaccine[]> {
    await seedVaccines(); // Ensure vaccines exist
    const docs = await VaccineModel.find().sort({ order: 1 }).lean();
    return docs.map(({ _id, ...data }) => ({ id: _id, ...data }));
}

export async function getVaccinations(userId: string): Promise<MergedVaccination[]> {
    await connectToDatabase();
    const [allVaccines, statuses] = await Promise.all([
        getAllVaccines(),
        UserVaccinationStatusModel.find({ userId }).lean(),
    ]);

    const userStatuses = new Map(statuses.map((status) => [status.vaccineId, status]));

    return allVaccines.map((vaccine) => {
        const userStatus = userStatuses.get(vaccine.id);
        return {
            ...vaccine,
            status: userStatus?.status ?? 0,
            imageUrl: userStatus?.imageUrl,
        };
    });
}

export async function updateVaccinationStatus(userId: string, vaccineId: string, status: 0 | 1, imageUrl?: string): Promise<void> {
    try {
        await connectToDatabase();

        // Marking as pending removes the image. Otherwise a new image replaces the old one,
        // and the old one is kept when no new image is provided.
        const update = status === 0
            ? { $set: { status }, $unset: { imageUrl: 1 as const } }
            : { $set: { status, ...(imageUrl && { imageUrl }) } };

        await UserVaccinationStatusModel.updateOne({ userId, vaccineId }, update, { upsert: true });
    } catch(e) {
        console.error("Error updating vaccination status:", e);
        throw new Error("Could not update vaccination status.", { cause: e });
    }
}
