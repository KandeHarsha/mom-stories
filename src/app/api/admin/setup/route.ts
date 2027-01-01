import { connectToDatabase } from '@/lib/mongodb';
import { UserModel } from '@/models/user';
import { NextRequest } from 'next/server';
import { reportError } from '@/lib/report-error';

/**
 * This is a one-time setup route to set the first admin.
 * In production, you should protect this with a secret key or remove it after first use.
 */
export async function POST(request: NextRequest) {
  try {
    const { email, secretKey } = await request.json();
    
    // IMPORTANT: Add a secret key check for security
    const ADMIN_SETUP_SECRET = process.env.ADMIN_SETUP_SECRET;
    
    if (!ADMIN_SETUP_SECRET) {
      return Response.json(
        { error: 'Admin setup is not configured' },
        { status: 500 }
      );
    }
    
    if (secretKey !== ADMIN_SETUP_SECRET) {
      return Response.json(
        { error: 'Invalid secret key' },
        { status: 403 }
      );
    }

    await connectToDatabase();
    const result = await UserModel.updateOne({ email }, { $set: { role: 'admin' } });

    if (result.matchedCount === 0) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return Response.json({ 
      success: true, 
      message: `User ${email} has been set as admin` 
    });
    
  } catch (error) {
    console.error('Error setting admin:', error);
    reportError(error, { status: 500 });
    return Response.json(
      { error: 'Failed to set admin role' },
      { status: 500 }
    );
  }
}
