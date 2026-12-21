// src/models/customer-support-ticket.ts
import { Schema } from 'mongoose';
import type { CustomerSupportTicket } from '@/services/customer-support-service';
import { defineModel, stringId, type Stored } from './shared';

export type CustomerSupportTicketDocument = Stored<CustomerSupportTicket>;

const schema = new Schema<CustomerSupportTicketDocument>(
    {
        _id: stringId,
        type: { type: String, enum: ['bugReport', 'featureRequest', 'general'], required: true },
        userId: String, // absent on anonymous tickets
        email: String,
        query: { type: String, required: true },
        status: { type: String, default: 'submitted' },
    },
    { collection: 'customerSupport', timestamps: true, versionKey: false }
);

schema.index({ userId: 1, createdAt: -1 });

export const CustomerSupportTicketModel = defineModel<CustomerSupportTicketDocument>('CustomerSupportTicket', schema);
