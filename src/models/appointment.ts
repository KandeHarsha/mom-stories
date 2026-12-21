// src/models/appointment.ts
import { Schema } from 'mongoose';
import type { Appointment } from '@/services/appointment-service';
import { defineModel, stringId, type Stored } from './shared';

export type AppointmentDocument = Stored<Appointment>;

const schema = new Schema<AppointmentDocument>(
    {
        _id: stringId,
        userId: { type: String, required: true },
        date: { type: String, required: true }, // ISO date string
        type: { type: String, enum: ['doctor', 'lab', 'physiotherapy', 'dietitian', 'mental_wellness'] },
        fastingRequired: Boolean,
        doctor: String,
        notes: String,
        tests: { type: [String], default: undefined },
        medications: { type: [String], default: undefined },
        followUp: String,
        documents: { type: [String], default: undefined },
        exercises: { type: [String], default: undefined },
        painScore: { type: Number, min: 0, max: 10 },
        dietPlan: String,
        isFollowUp: Boolean,
        parentAppointmentId: String,
        isCancelled: Boolean,
        isRescheduled: Boolean,
    },
    { collection: 'appointments', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, date: -1 });

export const AppointmentModel = defineModel<AppointmentDocument>('Appointment', schema);
