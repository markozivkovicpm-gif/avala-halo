import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { localDb } from '@/lib/localDb';

const resend = new Resend(process.env.RESEND_API_KEY);

const SERVICES: Record<string, { name: string; duration: number }> = {
  tarot: { name: 'Tarot Reading', duration: 45 },
  photography: { name: 'Astral Photography', duration: 90 },
  birthchart: { name: 'Birth Chart Analysis', duration: 60 },
  ceremony: { name: 'Full Moon Ceremony', duration: 120 },
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, time, name, email, phone, service, message } = body;

    if (!date || !time || !name || !email || !phone || !service) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const serviceInfo = SERVICES[service] || SERVICES.tarot;
    
    // Parse the date and time
    const [hours, minutes] = time.split(':');
    const startTime = new Date(date);
    startTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + serviceInfo.duration);

    const formattedDate = startTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    
    const formattedTime = startTime.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    // Save booking to local database as PENDING
    const bookingId = `booking-${Date.now()}`;
    
    try {
      localDb.createBooking({
        id: bookingId,
        name,
        email,
        phone,
        service: serviceInfo.name,
        serviceId: service,
        date: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: serviceInfo.duration,
        message: message || '',
        status: 'pending',
        calendarEventId: null,
        createdAt: new Date().toISOString(),
        emailSent: false,
        smsSent: false,
        formattedDate,
        formattedTime,
      });
    } catch (dbError) {
      console.error('Failed to save booking:', dbError);
      return NextResponse.json(
        { error: 'Failed to save booking' },
        { status: 500 }
      );
    }

    // Send notification email to admin about new pending booking
    if (process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
      try {
        await resend.emails.send({
          from: 'Avala Halo <bookings@avalahalo.com>',
          to: process.env.NEXT_PUBLIC_ADMIN_EMAIL,
          subject: `🔔 New Booking Request: ${serviceInfo.name} - ${name}`,
          html: `
            <div style="font-family: sans-serif; padding: 20px;">
              <h2 style="color: #eebc51;">New Booking Request (Pending Approval)</h2>
              <p><strong>Client:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone}</p>
              <p><strong>Service:</strong> ${serviceInfo.name}</p>
              <p><strong>Date:</strong> ${formattedDate}</p>
              <p><strong>Time:</strong> ${formattedTime}</p>
              ${message ? `<p><strong>Message:</strong> ${message}</p>` : ''}
              <p style="margin-top: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">
                <strong>⚠️ Action Required:</strong> Please log in to your admin panel to confirm or reject this booking.
              </p>
            </div>
          `,
        });
      } catch (adminEmailError) {
        console.error('Failed to send admin notification:', adminEmailError);
      }
    }

    // Send acknowledgement email to client (not confirmation yet)
    try {
      await resend.emails.send({
        from: 'Avala Halo <bookings@avalahalo.com>',
        to: email,
        subject: `Booking Request Received - ${serviceInfo.name} ✨`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; background: linear-gradient(180deg, #1a103c 0%, #050510 100%); color: #aeeeff; padding: 40px; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #ffffff; font-size: 28px; margin: 0;">AVALA HALO</h1>
              <p style="color: #00f0ff; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 2px;">Cosmic Tarot & Photography</p>
            </div>
            
            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 30px; margin-bottom: 20px;">
              <h2 style="color: #eebc51; margin: 0 0 20px 0; font-size: 20px;">Booking Request Received ⏳</h2>
              <p style="margin: 0 0 20px 0;">Dear ${name},</p>
              <p style="margin: 0 0 20px 0;">Thank you for your booking request. We are reviewing your request and will confirm shortly.</p>
              
              <div style="background: rgba(238,188,81,0.1); border-left: 3px solid #eebc51; padding: 15px; margin: 20px 0;">
                <p style="margin: 0 0 10px 0;"><strong style="color: #eebc51;">Requested Service:</strong> ${serviceInfo.name}</p>
                <p style="margin: 0 0 10px 0;"><strong style="color: #eebc51;">Requested Date:</strong> ${formattedDate}</p>
                <p style="margin: 0 0 10px 0;"><strong style="color: #eebc51;">Requested Time:</strong> ${formattedTime}</p>
                <p style="margin: 0;"><strong style="color: #eebc51;">Duration:</strong> ${serviceInfo.duration} minutes</p>
              </div>
              
              <p style="margin: 20px 0 0 0; color: rgba(174,238,255,0.8); font-size: 14px;">
                You will receive a confirmation email once your booking is approved.
              </p>
            </div>
            
            <p style="text-align: center; color: rgba(174,238,255,0.6); font-size: 12px; margin-top: 30px;">
              May the cosmos guide your journey.
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send acknowledgement email:', emailError);
    }

    return NextResponse.json({
      success: true,
      bookingId,
      status: 'pending',
      message: 'Your booking request has been received and is pending confirmation.',
    });
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
