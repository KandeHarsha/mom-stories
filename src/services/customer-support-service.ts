// src/services/customer-support-service.ts
import { connectToDatabase } from '@/lib/mongodb';
import { toSerializedTimestamp, type SerializedTimestamp } from '@/lib/timestamp';
import { CustomerSupportTicketModel } from '@/models/customer-support-ticket';

export interface CustomerSupportTicket {
    id: string;
    type: 'bugReport' | 'featureRequest' | 'general';
    userId?: string;
    email?: string;
    query: string;
    status: string;
    createdAt: SerializedTimestamp;
    updatedAt: SerializedTimestamp;
}

export async function createCustomerSupportTicket(
    ticketData: {
        type: 'bugReport' | 'featureRequest' | 'general';
        userId?: string;
        email?: string;
        query: string;
        status: string;
    }
) {
    try {
        await connectToDatabase();
        const created = await CustomerSupportTicketModel.create(ticketData);
        return created._id;
    } catch (e) {
        console.error("Error adding customer support ticket: ", e);
        throw new Error('Could not save customer support ticket.', { cause: e });
    }
}

export async function getCustomerSupportTickets(userId: string): Promise<CustomerSupportTicket[]> {
    try {
        await connectToDatabase();
        const docs = await CustomerSupportTicketModel.find({ userId }).sort({ createdAt: -1 }).lean();
        return docs.map(({ _id, createdAt, updatedAt, ...data }) => ({
            id: _id,
            ...data,
            createdAt: toSerializedTimestamp(createdAt),
            updatedAt: toSerializedTimestamp(updatedAt),
        }));
    } catch (e) {
        console.error("Error getting customer support tickets: ", e);
        throw new Error('Could not retrieve customer support tickets.', { cause: e });
    }
}

export async function updateCustomerSupportTicketStatus(
    ticketId: string,
    status: string
): Promise<void> {
    try {
        await connectToDatabase();
        const result = await CustomerSupportTicketModel.updateOne({ _id: ticketId }, { $set: { status } });

        if (result.matchedCount === 0) {
            throw new Error('Customer support ticket not found.');
        }
    } catch (e) {
        console.error("Error updating customer support ticket status: ", e);
        throw new Error('Could not update customer support ticket status.', { cause: e });
    }
}
