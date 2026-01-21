import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { localDb } from '@/lib/localDb';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, type, subject, message } = body;

    if (!bookingId || !type || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get booking from local database
    const booking = localDb.getBooking(bookingId);
    
    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    if (type === 'email') {
      // Send email via Resend
      await resend.emails.send({
        from: 'Avala Halo <bookings@avalahalo.com>',
        to: booking.email,
        subject: subject || 'Message from Avala Halo',
        html: `
          <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: linear-gradient(180deg, #1a103c 0%, #050510 100%); color: #aeeeff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #ffffff; font-size: 28px; margin: 0;">AVALA HALO</h1>
              <p style="color: #00f0ff; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 2px;">Cosmic Tarot & Photography</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 30px; margin-bottom: 20px;">
              <p style="margin: 0 0 20px 0;">Dear ${booking.name},</p>
              <div style="white-space: pre-wrap;">${message}</div>
            </div>
            
            <p style="text-align: center; color: rgba(174,238,255,0.6); font-size: 12px; margin-top: 30px;">
              May the cosmos guide your journey.
            </p>
          </div>
        `,
      });

      // Update booking record
      localDb.updateBooking(bookingId, {
        emailSent: true,
      });

      return NextResponse.json({ success: true, type: 'email' });
    }

    if (type === 'sms') {
      // For SMS, we'll use a placeholder - you can integrate Twilio or another SMS provider
      console.log(`SMS would be sent to ${booking.phone}: ${message}`);
      
      // Update booking record
      localDb.updateBooking(bookingId, {
        smsSent: true,
      });

      return NextResponse.json({ 
        success: true, 
        type: 'sms',
        note: 'SMS integration requires Twilio or similar service. Message logged for now.'
      });
    }

    return NextResponse.json(
      { error: 'Invalid message type' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
