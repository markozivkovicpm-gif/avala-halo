'use client';

import { useState, useEffect } from 'react';

interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  duration: number;
  message: string;
  status: string;
  createdAt: string;
  emailSent: boolean;
  smsSent: boolean;
  formattedDate?: string;
  formattedTime?: string;
}

export default function BookingsEditor() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [messageType, setMessageType] = useState<'email' | 'sms'>('email');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'upcoming' | 'past'>('pending');
  const [confirmingBooking, setConfirmingBooking] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch('/api/bookings');
      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!selectedBooking || !message) return;
    
    setSending(true);
    setSendStatus(null);

    try {
      const response = await fetch('/api/bookings/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          type: messageType,
          subject: messageType === 'email' ? subject : undefined,
          message,
        }),
      });

      if (response.ok) {
        setSendStatus({ type: 'success', message: `${messageType === 'email' ? 'Email' : 'SMS'} sent successfully!` });
        setMessage('');
        setSubject('');
        fetchBookings();
      } else {
        const data = await response.json();
        setSendStatus({ type: 'error', message: data.error || 'Failed to send message' });
      }
    } catch {
      setSendStatus({ type: 'error', message: 'Failed to send message' });
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const filteredBookings = bookings.filter((booking) => {
    const bookingDate = new Date(booking.date);
    const now = new Date();
    
    if (filter === 'pending') {
      return booking.status === 'pending';
    } else if (filter === 'upcoming') {
      return bookingDate >= now && booking.status !== 'pending';
    } else if (filter === 'past') {
      return bookingDate < now;
    }
    return true;
  });

  const isUpcoming = (dateString: string) => new Date(dateString) >= new Date();

  const handleConfirmBooking = async (bookingId: string, action: 'confirm' | 'reject') => {
    setConfirmingBooking(bookingId);
    setConfirmError(null);

    try {
      const response = await fetch('/api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, action }),
      });

      if (response.ok) {
        fetchBookings();
        if (selectedBooking?.id === bookingId) {
          setSelectedBooking(null);
        }
      } else {
        const data = await response.json();
        setConfirmError(data.error || `Failed to ${action} booking`);
      }
    } catch {
      setConfirmError(`Failed to ${action} booking`);
    } finally {
      setConfirmingBooking(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="text-xs px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400">⏳ Pending</span>;
      case 'confirmed':
        return <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400">✓ Confirmed</span>;
      case 'rejected':
        return <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400">✗ Rejected</span>;
      default:
        return <span className="text-xs px-2 py-0.5 rounded bg-gray-500/20 text-gray-400">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-2 border-halo-cyan/30 border-t-halo-cyan rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Bookings Manager</h2>
        <p className="text-text-blue/60 text-sm">View and manage client bookings, send emails or SMS</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['pending', 'upcoming', 'past', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              filter === f
                ? f === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-halo-cyan/20 text-halo-cyan'
                : 'text-text-blue/70 hover:bg-white/5'
            }`}
          >
            {f} ({f === 'all' 
              ? bookings.length 
              : f === 'pending'
              ? bookings.filter(b => b.status === 'pending').length
              : bookings.filter(b => f === 'upcoming' ? isUpcoming(b.date) && b.status !== 'pending' : !isUpcoming(b.date)).length
            })
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bookings List */}
        <div className="border border-white/10 rounded-lg overflow-hidden">
          <div className="bg-white/5 px-4 py-3 border-b border-white/10">
            <h3 className="font-cinzel text-halo-cyan">Bookings</h3>
          </div>
          
          <div className="max-h-[500px] overflow-y-auto">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-8 text-text-blue/50">
                No {filter === 'all' ? '' : filter} bookings found
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  onClick={() => setSelectedBooking(booking)}
                  className={`p-4 border-b border-white/5 cursor-pointer transition-all ${
                    selectedBooking?.id === booking.id
                      ? 'bg-halo-cyan/10'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-text-blue">{booking.name}</p>
                      <p className="text-sm text-text-blue/60">{booking.service}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm ${isUpcoming(booking.date) ? 'text-halo-cyan' : 'text-text-blue/50'}`}>
                        {formatDate(booking.date)}
                      </p>
                      <p className="text-sm text-text-blue/50">{formatTime(booking.date)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2 flex-wrap items-center">
                    {getStatusBadge(booking.status)}
                    {booking.emailSent && (
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                        ✓ Email Sent
                      </span>
                    )}
                  </div>
                  
                  {/* Confirm/Reject Buttons for Pending */}
                  {booking.status === 'pending' && (
                    <div className="flex gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleConfirmBooking(booking.id, 'confirm')}
                        disabled={confirmingBooking === booking.id}
                        className="flex-1 px-3 py-1.5 text-xs font-semibold rounded bg-green-500/20 text-green-400 hover:bg-green-500/30 disabled:opacity-50 transition-all"
                      >
                        {confirmingBooking === booking.id ? '...' : '✓ Confirm'}
                      </button>
                      <button
                        onClick={() => handleConfirmBooking(booking.id, 'reject')}
                        disabled={confirmingBooking === booking.id}
                        className="flex-1 px-3 py-1.5 text-xs font-semibold rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 disabled:opacity-50 transition-all"
                      >
                        {confirmingBooking === booking.id ? '...' : '✗ Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Booking Details & Message Form */}
        <div className="border border-white/10 rounded-lg">
          {selectedBooking ? (
            <div>
              {/* Booking Details */}
              <div className="bg-white/5 px-4 py-3 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-cinzel text-halo-cyan">Client Details</h3>
                {getStatusBadge(selectedBooking.status)}
              </div>
              
              {/* Confirm/Reject Buttons in Detail Panel */}
              {selectedBooking.status === 'pending' && (
                <div className="p-4 bg-yellow-500/10 border-b border-white/10">
                  <p className="text-yellow-400 text-sm mb-3">⏳ This booking is awaiting your confirmation</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleConfirmBooking(selectedBooking.id, 'confirm')}
                      disabled={confirmingBooking === selectedBooking.id}
                      className="flex-1 px-4 py-2 font-semibold rounded-lg bg-green-500 text-white hover:bg-green-600 disabled:opacity-50 transition-all"
                    >
                      {confirmingBooking === selectedBooking.id ? 'Processing...' : '✓ Confirm Booking'}
                    </button>
                    <button
                      onClick={() => handleConfirmBooking(selectedBooking.id, 'reject')}
                      disabled={confirmingBooking === selectedBooking.id}
                      className="flex-1 px-4 py-2 font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 transition-all"
                    >
                      {confirmingBooking === selectedBooking.id ? 'Processing...' : '✗ Reject Booking'}
                    </button>
                  </div>
                  {confirmError && (
                    <p className="text-red-400 text-sm mt-2">{confirmError}</p>
                  )}
                </div>
              )}
              
              <div className="p-4 space-y-4 border-b border-white/10">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-text-blue/50">Name:</span>
                    <p className="text-text-blue">{selectedBooking.name}</p>
                  </div>
                  <div>
                    <span className="text-text-blue/50">Service:</span>
                    <p className="text-text-blue">{selectedBooking.service}</p>
                  </div>
                  <div>
                    <span className="text-text-blue/50">Email:</span>
                    <p className="text-halo-cyan">{selectedBooking.email}</p>
                  </div>
                  <div>
                    <span className="text-text-blue/50">Phone:</span>
                    <p className="text-card-gold">{selectedBooking.phone}</p>
                  </div>
                  <div>
                    <span className="text-text-blue/50">Date:</span>
                    <p className="text-text-blue">{formatDate(selectedBooking.date)}</p>
                  </div>
                  <div>
                    <span className="text-text-blue/50">Time:</span>
                    <p className="text-text-blue">{formatTime(selectedBooking.date)}</p>
                  </div>
                </div>
                
                {selectedBooking.message && (
                  <div>
                    <span className="text-text-blue/50 text-sm">Client Message:</span>
                    <p className="text-text-blue text-sm mt-1 p-2 bg-white/5 rounded">
                      {selectedBooking.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Send Message Form */}
              <div className="p-4 space-y-4">
                <div>
                  <h4 className="font-cinzel text-white mb-3">Send Message</h4>
                  
                  {/* Message Type Toggle */}
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => setMessageType('email')}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        messageType === 'email'
                          ? 'bg-halo-cyan text-bg-deep'
                          : 'border border-white/20 text-text-blue/70 hover:border-halo-cyan'
                      }`}
                    >
                      📧 Email
                    </button>
                    <button
                      onClick={() => setMessageType('sms')}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        messageType === 'sms'
                          ? 'bg-card-gold text-bg-deep'
                          : 'border border-white/20 text-text-blue/70 hover:border-card-gold'
                      }`}
                    >
                      📱 SMS
                    </button>
                  </div>

                  {/* Subject (Email only) */}
                  {messageType === 'email' && (
                    <div className="mb-3">
                      <label className="block text-text-blue/70 text-sm mb-2">Subject</label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Email subject line"
                        className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Message */}
                  <div className="mb-3">
                    <label className="block text-text-blue/70 text-sm mb-2">Message</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={messageType === 'email' ? 'Write your email message...' : 'Write your SMS (160 chars recommended)...'}
                      rows={4}
                      className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-2 text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none resize-none"
                    />
                    {messageType === 'sms' && (
                      <p className="text-text-blue/40 text-xs mt-1">
                        {message.length}/160 characters
                      </p>
                    )}
                  </div>

                  {/* Quick Templates */}
                  <div className="mb-4">
                    <p className="text-text-blue/50 text-xs mb-2">Quick Templates:</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSubject('Reminder: Your Upcoming Session');
                          setMessage(`Hi ${selectedBooking.name},\n\nThis is a friendly reminder about your ${selectedBooking.service} session scheduled for ${formatDate(selectedBooking.date)} at ${formatTime(selectedBooking.date)}.\n\nLooking forward to seeing you!\n\nBest,\nAvala Halo`);
                        }}
                        className="text-xs px-2 py-1 rounded border border-white/20 text-text-blue/70 hover:border-halo-cyan hover:text-halo-cyan"
                      >
                        Reminder
                      </button>
                      <button
                        onClick={() => {
                          setSubject('Thank You for Your Visit');
                          setMessage(`Hi ${selectedBooking.name},\n\nThank you for your ${selectedBooking.service} session. It was wonderful connecting with you.\n\nIf you have any questions or would like to book another session, feel free to reach out.\n\nMay the cosmos guide your journey,\nAvala Halo`);
                        }}
                        className="text-xs px-2 py-1 rounded border border-white/20 text-text-blue/70 hover:border-halo-cyan hover:text-halo-cyan"
                      >
                        Thank You
                      </button>
                      <button
                        onClick={() => {
                          setSubject('Rescheduling Your Session');
                          setMessage(`Hi ${selectedBooking.name},\n\nI need to reschedule your ${selectedBooking.service} session. Please reply with your availability, or visit our website to book a new time.\n\nApologies for any inconvenience.\n\nBest,\nAvala Halo`);
                        }}
                        className="text-xs px-2 py-1 rounded border border-white/20 text-text-blue/70 hover:border-halo-cyan hover:text-halo-cyan"
                      >
                        Reschedule
                      </button>
                    </div>
                  </div>

                  {/* Status Message */}
                  {sendStatus && (
                    <div className={`p-3 rounded-lg text-sm ${
                      sendStatus.type === 'success' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {sendStatus.message}
                    </div>
                  )}

                  {/* Send Button */}
                  <button
                    onClick={sendMessage}
                    disabled={sending || !message}
                    className={`w-full py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      messageType === 'email'
                        ? 'bg-halo-cyan text-bg-deep hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                        : 'bg-card-gold text-bg-deep hover:shadow-[0_0_20px_rgba(238,188,81,0.4)]'
                    }`}
                  >
                    {sending ? 'Sending...' : `Send ${messageType === 'email' ? 'Email' : 'SMS'}`}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full py-12 text-text-blue/50">
              Select a booking to view details
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
