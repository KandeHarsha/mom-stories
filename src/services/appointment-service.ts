// src/services/appointment-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { AppointmentModel, type AppointmentDocument } from '@/models/appointment';

export type AppointmentType = 'doctor' | 'lab' | 'physiotherapy' | 'dietitian' | 'mental_wellness';

export interface Appointment {
    id: string;
    userId: string;
    date: string; // ISO date string
    type?: AppointmentType;
    fastingRequired?: boolean;
    doctor?: string;
    notes?: string;
    tests?: string[];
    medications?: string[];
    followUp?: string; // ISO date string for follow-up appointment
    documents?: string[]; // Array of document URLs
    exercises?: string[];
    painScore?: number; // 0-10
    dietPlan?: string;
    isFollowUp?: boolean;
    parentAppointmentId?: string; // Reference to parent appointment if this is a follow-up
    isCancelled?: boolean;
    isRescheduled?: boolean;
    createdAt: Date;
    updatedAt?: Date;
}

function toAppointment({ _id, ...data }: AppointmentDocument): Appointment {
    return { id: _id, ...data };
}

export async function addAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt' | 'notes' | 'medications' | 'followUp' | 'documents' | 'exercises' | 'painScore' | 'dietPlan'>) {
    try {
        await connectToDatabase();
        const created = await AppointmentModel.create(appointment);
        return created._id;
    } catch (e) {
        console.error("Error adding appointment: ", e);
        throw new Error('Could not save appointment.', { cause: e });
    }
}

export async function updateAppointment(appointmentId: string, userId: string, data: Partial<Pick<Appointment, 'date' | 'fastingRequired' | 'tests' | 'notes' | 'medications' | 'followUp' | 'documents' | 'exercises' | 'painScore' | 'dietPlan' | 'isCancelled' | 'isRescheduled'>>): Promise<void> {
    try {
        await connectToDatabase();
        const result = await AppointmentModel.updateOne({ _id: appointmentId, userId }, { $set: data });

        if (result.matchedCount === 0) {
            throw new Error("Unauthorized or appointment not found.");
        }
    } catch (e) {
        console.error("Error updating appointment: ", e);
        throw new Error('Could not update appointment.', { cause: e });
    }
}

export async function getAppointmentById(appointmentId: string, userId: string): Promise<Appointment | null> {
    await connectToDatabase();
    const doc = await AppointmentModel.findOne({ _id: appointmentId, userId }).lean();
    return doc ? toAppointment(doc) : null;
}

export async function getAppointments(userId: string): Promise<Appointment[]> {
    try {
        await connectToDatabase();
        const docs = await AppointmentModel.find({ userId }).sort({ date: -1 }).lean();
        return docs.map(toAppointment);
    } catch (e) {
        console.error("Error getting appointments: ", e);
        throw new Error('Could not fetch appointments.', { cause: e });
    }
}
