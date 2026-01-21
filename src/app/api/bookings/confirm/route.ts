import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Resend } from 'resend';
import { localDb } from '@/lib/localDb';

const resend = new Resend(process.env.RESEND_API_KEY);

// Google Calendar setup
const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
  scopes: ['https://www.googleapis.com/auth/calendar'],
});

const calendar = google.calendar({ version: 'v3', auth });
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || 'primary';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, action } = body;

    if (!bookingId || !action) {
      return NextResponse.json(
        { error: 'Missing bookingId or action' },
        { status: 400 }
      );
    }

    if (action !== 'confirm' && action !== 'reject') {
      return NextResponse.json(
        { error: 'Invalid action. Must be "confirm" or "reject"' },
        { status: 400 }
      );
    }

    // Get the booking from local database
    const booking = localDb.getBooking(bookingId);

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    if (action === 'reject') {
      // Update booking status to rejected
      localDb.updateBooking(bookingId, {
        status: 'rejected',
        rejectedAt: new Date().toISOString(),
      });

      // Send rejection email to client
      try {
        await resend.emails.send({
          from: 'Avala Halo <bookings@avalahalo.com>',
          to: booking.email,
          subject: `Booking Update - ${booking.service}`,
          html: `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: linear-gradient(180deg, #1a103c 0%, #050510 100%); color: #aeeeff; padding: 40px; border-radius: 16px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #ffffff; font-size: 28px; margin: 0;">AVALA HALO</h1>
                <p style="color: #00f0ff; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 2px;">Cosmic Tarot & Photography</p>
              </div>
              
              <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 30px; margin-bottom: 20px;">
                <h2 style="color: #eebc51; margin: 0 0 20px 0; font-size: 20px;">Booking Update</h2>
                <p style="margin: 0 0 20px 0;">Dear ${booking.name},</p>
                <p style="margin: 0 0 20px 0;">Unfortunately, we are unable to accommodate your booking request for <strong>${booking.service}</strong> on <strong>${booking.formattedDate}</strong> at <strong>${booking.formattedTime}</strong>.</p>
                <p style="margin: 0 0 20px 0;">We apologize for any inconvenience. Please feel free to book another time that works for you.</p>
                
                <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://avalahalo.com'}" style="display: inline-block; background: linear-gradient(135deg, #eebc51 0%, #d4a543 100%); color: #050510; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 10px;">
                  Book Again
                </a>
              </div>
              
              <p style="text-align: center; color: rgba(174,238,255,0.6); font-size: 12px; margin-top: 30px;">
                May the cosmos guide your journey.
              </p>
            </div>
          `,
        });
      } catch (emailError) {
        console.error('Failed to send rejection email:', emailError);
      }

      return NextResponse.json({
        success: true,
        message: 'Booking rejected',
        status: 'rejected',
      });
    }

    // Action is 'confirm' - Create Google Calendar event
    let calendarEventId = null;
    try {
      const event = await calendar.events.insert({
        calendarId: CALENDAR_ID,
        requestBody: {
          summary: `${booking.service} - ${booking.name}`,
          description: `
Client: ${booking.name}
Email: ${booking.email}
Phone: ${booking.phone}
Service: ${booking.service}
Duration: ${booking.duration} minutes
${booking.message ? `\nMessage: ${booking.message}` : ''}

Booking ID: ${bookingId}
          `.trim(),
          start: {
            dateTime: booking.date,
            timeZone: 'Europe/Belgrade',
          },
          end: {
            dateTime: booking.endTime,
            timeZone: 'Europe/Belgrade',
          },
          reminders: {
            useDefault: false,
            overrides: [
              { method: 'email', minutes: 24 * 60 },
              { method: 'popup', minutes: 60 },
            ],
          },
        },
      });
      calendarEventId = event.data.id;
    } catch (calendarError) {
      console.error('Failed to create calendar event:', calendarError);
      return NextResponse.json(
        { error: 'Failed to create calendar event' },
        { status: 500 }
      );
    }

    // Update booking status to confirmed
    localDb.updateBooking(bookingId, {
      status: 'confirmed',
      calendarEventId,
      confirmedAt: new Date().toISOString(),
    });

    // Send confirmation email to client
    try {
      await resend.emails.send({
        from: 'Avala Halo <bookings@avalahalo.com>',
        to: booking.email,
        subject: `✨ Booking Confirmed - ${booking.service}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: linear-gradient(180deg, #1a103c 0%, #050510 100%); color: #aeeeff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #ffffff; font-size: 28px; margin: 0;">AVALA HALO</h1>
              <p style="color: #00f0ff; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 2px;">Cosmic Tarot & Photography</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 30px; margin-bottom: 20px;">
              <h2 style="color: #00f0ff; margin: 0 0 20px 0; font-size: 20px;">🎉 Your Booking is Confirmed!</h2>
              <p style="margin: 0 0 20px 0;">Dear ${booking.name},</p>
              <p style="margin: 0 0 20px 0;">Great news! Your booking has been confirmed. We look forward to seeing you!</p>
              
              <div style="background: rgba(0,240,255,0.1); border-left: 3px solid #00f0ff; padding: 15px; margin: 20px 0;">
                <p style="margin: 0 0 10px 0;"><strong style="color: #00f0ff;">Service:</strong> ${booking.service}</p>
                <p style="margin: 0 0 10px 0;"><strong style="color: #00f0ff;">Date:</strong> ${booking.formattedDate}</p>
                <p style="margin: 0 0 10px 0;"><strong style="color: #00f0ff;">Time:</strong> ${booking.formattedTime}</p>
                <p style="margin: 0;"><strong style="color: #00f0ff;">Duration:</strong> ${booking.duration} minutes</p>
              </div>
              
              <div style="background: rgba(238,188,81,0.1); border-radius: 8px; padding: 15px; margin-top: 20px;">
                <p style="margin: 0; color: #eebc51; font-size: 14px;">
                  📍 Please arrive 5 minutes early to prepare for your session.
                </p>
              </div>
            </div>
            
            <p style="text-align: center; color: rgba(174,238,255,0.6); font-size: 12px; margin-top: 30px;">
              May the cosmos guide your journey. ✨
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Booking confirmed and added to calendar',
      status: 'confirmed',
      calendarEventId,
    });
  } catch (error) {
    console.error('Confirm booking error:', error);
    return NextResponse.json(
      { error: 'Failed to process booking' },
      { status: 500 }
    );
  }
}
