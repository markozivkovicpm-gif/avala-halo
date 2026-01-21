import { NextResponse } from 'next/server';
import { localDb } from '@/lib/localDb';

export async function GET() {
  try {
    const bookings = localDb.getAllBookings();
    
    // Sort by createdAt descending
    bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('Fetch bookings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}
