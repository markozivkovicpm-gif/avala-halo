'use client';

import { useState, useCallback, useMemo } from 'react';
import { useSiteConfig } from '@/contexts/SiteConfigContext';

interface TimeSlot {
  time: string;
  display: string;
  available: boolean;
}

interface BookingData {
  date: Date | null;
  time: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

interface AvailableDate {
  date: Date;
  dayName: string;
  dayNum: number;
  monthName: string;
}

const DEFAULT_SERVICES = [
  { id: 'tarot', name: 'Tarot Reading', duration: 45 },
  { id: 'photography', name: 'Astral Photography', duration: 90 },
  { id: 'birthchart', name: 'Birth Chart Analysis', duration: 60 },
  { id: 'ceremony', name: 'Full Moon Ceremony', duration: 120 },
];

const TIME_SLOTS = [
  { time: '09:00', display: '9:00 AM' },
  { time: '10:00', display: '10:00 AM' },
  { time: '11:00', display: '11:00 AM' },
  { time: '13:00', display: '1:00 PM' },
  { time: '14:00', display: '2:00 PM' },
  { time: '15:00', display: '3:00 PM' },
  { time: '16:00', display: '4:00 PM' },
  { time: '17:00', display: '5:00 PM' },
];

type CalendarView = 'week' | 'month' | 'year';

export default function BookingWizard() {
  const { config } = useSiteConfig();
  
  // Get enabled services from config, fallback to defaults
  const services = useMemo(() => {
    const configServices = config.services?.filter(s => s.enabled) || [];
    if (configServices.length > 0) {
      return configServices.map(s => ({
        id: s.id,
        name: s.title,
        duration: parseInt(s.duration) || 60,
      }));
    }
    return DEFAULT_SERVICES;
  }, [config.services]);
  
  const [step, setStep] = useState(1);
  const [calendarView, setCalendarView] = useState<CalendarView>('week');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [weekStart, setWeekStart] = useState<Date>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return tomorrow;
  });
  const [booking, setBooking] = useState<BookingData>({
    date: null,
    time: '',
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
  });
  const [error, setError] = useState('');

  // Get 7 days starting from weekStart
  const getNext7Days = () => {
    const days: AvailableDate[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      days.push({
        date,
        dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: date.getDate(),
        monthName: date.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
    return days;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < startingDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getWeekDays = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);
    
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const isPastDate = (checkDate: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const check = new Date(checkDate);
    check.setHours(0, 0, 0, 0);
    return check <= today;
  };

  const isSelectedDate = (checkDate: Date) => {
    if (!booking.date) return false;
    return (
      booking.date.getDate() === checkDate.getDate() &&
      booking.date.getMonth() === checkDate.getMonth() &&
      booking.date.getFullYear() === checkDate.getFullYear()
    );
  };

  const handleDateSelect = useCallback(async (selectedDate: Date) => {
    if (isPastDate(selectedDate)) return;
    
    setBooking(prev => ({ ...prev, date: selectedDate, time: '' }));
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/calendar/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: selectedDate.toISOString() }),
      });

      if (!response.ok) throw new Error('Failed to check availability');

      const data = await response.json();
      const busyTimes = data.busy || [];

      const slots: TimeSlot[] = TIME_SLOTS.map((slot) => {
        const slotDateTime = new Date(selectedDate);
        const [hours, minutes] = slot.time.split(':');
        slotDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        const isBusy = busyTimes.some((busy: { start: string; end: string }) => {
          const busyStart = new Date(busy.start);
          const busyEnd = new Date(busy.end);
          return slotDateTime >= busyStart && slotDateTime < busyEnd;
        });

        return { ...slot, available: !isBusy };
      });

      setAvailableSlots(slots);
      setStep(2);
    } catch (err) {
      console.error('Error checking availability:', err);
      setAvailableSlots(TIME_SLOTS.map((slot) => ({ ...slot, available: true })));
      setStep(2);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleTimeSelect = (time: string) => {
    setBooking({ ...booking, time });
    setStep(3);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/calendar/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: booking.date?.toISOString(),
          time: booking.time,
          name: booking.name,
          email: booking.email,
          phone: booking.phone,
          service: booking.service,
          message: booking.message,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to book appointment');
      }

      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const goToPrevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const goToNextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  const goToPrevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };
  const goToNextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const canGoBackWeek = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    return weekStart > tomorrow;
  };

  const canGoBackMonth = () => {
    const today = new Date();
    return currentMonth.getMonth() > today.getMonth() || currentMonth.getFullYear() > today.getFullYear();
  };

  return (
    <div className="glass-card p-4 md:p-6">
      {/* Compact Progress */}
      <div className="flex items-center justify-center gap-1 mb-4">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`w-2 h-2 rounded-full transition-all ${
              step >= s ? 'bg-halo-cyan' : 'bg-white/20'
            }`}
          />
        ))}
      </div>

      {/* Step 1: Date Selection */}
      {step === 1 && (
        <div>
          {/* View Toggle */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-cinzel text-lg text-white">Select Date</h3>
            <div className="flex gap-1 text-xs">
              {(['week', 'month', 'year'] as CalendarView[]).map((view) => (
                <button
                  key={view}
                  onClick={() => setCalendarView(view)}
                  className={`px-2 py-1 rounded transition-all capitalize ${
                    calendarView === view
                      ? 'bg-halo-cyan/20 text-halo-cyan'
                      : 'text-text-blue/50 hover:text-text-blue'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>
          </div>

          {/* Week View - Next 7 Days with Navigation */}
          {calendarView === 'week' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={goToPrevWeek}
                  disabled={!canGoBackWeek()}
                  className={`p-1 rounded ${canGoBackWeek() ? 'text-halo-cyan hover:bg-halo-cyan/10' : 'text-text-blue/20'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-sm text-text-blue">
                  {getNext7Days()[0].monthName} {getNext7Days()[0].dayNum} - {getNext7Days()[6].monthName} {getNext7Days()[6].dayNum}
                </span>
                <button onClick={goToNextWeek} className="p-1 rounded text-halo-cyan hover:bg-halo-cyan/10">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getNext7Days().map((day, i) => (
                  <button
                    key={i}
                    onClick={() => handleDateSelect(day.date)}
                    disabled={isLoading}
                    className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                      isSelectedDate(day.date)
                        ? 'bg-halo-cyan text-bg-deep'
                        : 'hover:bg-halo-cyan/20 text-text-blue hover:text-halo-cyan'
                    } ${isLoading ? 'opacity-50' : ''}`}
                  >
                    <span className="text-[10px] opacity-70">{day.dayName}</span>
                    <span className="text-lg font-semibold">{day.dayNum}</span>
                    <span className="text-[10px] opacity-70">{day.monthName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Month View */}
          {calendarView === 'month' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <button
                  onClick={goToPrevMonth}
                  disabled={!canGoBackMonth()}
                  className={`p-1 rounded ${canGoBackMonth() ? 'text-halo-cyan hover:bg-halo-cyan/10' : 'text-text-blue/20'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-sm text-text-blue font-medium">
                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={goToNextMonth} className="p-1 rounded text-halo-cyan hover:bg-halo-cyan/10">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
                {dayNames.map((d, idx) => (
                  <span key={idx} className="text-[10px] text-text-blue/40 py-1">{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {getDaysInMonth(currentMonth).map((day, i) => {
                  const dateToCheck = day !== null ? new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day) : null;
                  return (
                    <div key={i} className="aspect-square">
                      {day !== null && dateToCheck && (
                        <button
                          onClick={() => !isPastDate(dateToCheck) && handleDateSelect(dateToCheck)}
                          disabled={isPastDate(dateToCheck) || isLoading}
                          className={`w-full h-full rounded text-xs font-medium transition-all ${
                            isPastDate(dateToCheck)
                              ? 'text-text-blue/20'
                              : isSelectedDate(dateToCheck)
                              ? 'bg-halo-cyan text-bg-deep'
                              : 'text-text-blue hover:bg-halo-cyan/20 hover:text-halo-cyan'
                          }`}
                        >
                          {day}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Year View */}
          {calendarView === 'year' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => setCurrentYear(currentYear - 1)}
                  disabled={currentYear <= new Date().getFullYear()}
                  className={`p-1 rounded ${currentYear > new Date().getFullYear() ? 'text-halo-cyan hover:bg-halo-cyan/10' : 'text-text-blue/20'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-sm text-text-blue font-medium">{currentYear}</span>
                <button onClick={() => setCurrentYear(currentYear + 1)} className="p-1 rounded text-halo-cyan hover:bg-halo-cyan/10">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {monthNames.map((month, i) => {
                  const isCurrentOrFuture = currentYear > new Date().getFullYear() || 
                    (currentYear === new Date().getFullYear() && i >= new Date().getMonth());
                  return (
                    <button
                      key={month}
                      onClick={() => {
                        if (isCurrentOrFuture) {
                          setCurrentMonth(new Date(currentYear, i, 1));
                          setCalendarView('month');
                        }
                      }}
                      disabled={!isCurrentOrFuture}
                      className={`py-3 rounded-lg text-sm transition-all ${
                        !isCurrentOrFuture
                          ? 'text-text-blue/20'
                          : 'text-text-blue hover:bg-halo-cyan/20 hover:text-halo-cyan'
                      }`}
                    >
                      {month}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-4">
              <div className="w-6 h-6 border-2 border-halo-cyan/30 border-t-halo-cyan rounded-full animate-spin" />
              <span className="ml-2 text-text-blue/60 text-sm">Checking availability...</span>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Time Slots */}
      {step === 2 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setStep(1)}
              className="text-halo-cyan text-sm flex items-center gap-1 hover:underline"
            >
              ← Back
            </button>
            <span className="text-text-blue/60 text-sm">
              {booking.date?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>

          <h3 className="font-cinzel text-lg text-white mb-3 text-center">Select Time</h3>

          <div className="grid grid-cols-4 gap-2">
            {availableSlots.map((slot) => (
              <button
                key={slot.time}
                onClick={() => slot.available && handleTimeSelect(slot.time)}
                disabled={!slot.available}
                className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                  !slot.available
                    ? 'bg-white/5 text-text-blue/20 cursor-not-allowed line-through'
                    : booking.time === slot.time
                    ? 'bg-halo-cyan text-bg-deep'
                    : 'bg-white/5 text-text-blue border border-white/10 hover:border-halo-cyan hover:text-halo-cyan'
                }`}
              >
                {slot.display}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Form */}
      {step === 3 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setStep(2)}
              className="text-halo-cyan text-sm flex items-center gap-1 hover:underline"
            >
              ← Back
            </button>
            <span className="text-text-blue/60 text-sm">
              {booking.date?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {TIME_SLOTS.find(s => s.time === booking.time)?.display}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <select
              value={booking.service}
              onChange={(e) => setBooking({ ...booking, service: e.target.value })}
              className="w-full bg-transparent border border-white/20 rounded-lg px-3 py-2 text-sm text-text-blue focus:border-halo-cyan focus:outline-none"
            >
              <option value="" className="bg-bg-deep">Select a service...</option>
              {services.map((service) => (
                <option key={service.id} value={service.id} className="bg-bg-deep">
                  {service.name} ({service.duration}min)
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={booking.name}
                onChange={(e) => setBooking({ ...booking, name: e.target.value })}
                placeholder="Full Name"
                className="bg-transparent border border-white/20 rounded-lg px-3 py-2 text-sm text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
              />
              <input
                type="tel"
                required
                value={booking.phone}
                onChange={(e) => setBooking({ ...booking, phone: e.target.value })}
                placeholder="Phone"
                className="bg-transparent border border-white/20 rounded-lg px-3 py-2 text-sm text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
              />
            </div>

            <input
              type="email"
              required
              value={booking.email}
              onChange={(e) => setBooking({ ...booking, email: e.target.value })}
              placeholder="Email"
              className="w-full bg-transparent border border-white/20 rounded-lg px-3 py-2 text-sm text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none"
            />

            <textarea
              value={booking.message}
              onChange={(e) => setBooking({ ...booking, message: e.target.value })}
              placeholder="Message (optional)"
              rows={2}
              className="w-full bg-transparent border border-white/20 rounded-lg px-3 py-2 text-sm text-text-blue placeholder:text-text-blue/30 focus:border-halo-cyan focus:outline-none resize-none"
            />

            {error && <p className="text-red-400 text-xs text-center">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-lg bg-halo-cyan text-bg-deep font-semibold text-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && (
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-yellow-500/20 flex items-center justify-center">
            <svg className="w-7 h-7 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="font-cinzel text-xl text-white mb-2">Request Received</h3>
          <p className="text-halo-cyan text-sm font-medium mb-3">
            {booking.date?.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {TIME_SLOTS.find((s) => s.time === booking.time)?.display}
          </p>
          <p className="text-yellow-400 text-xs mb-4 px-4 py-2 bg-yellow-500/10 rounded-lg inline-block">
            ⏳ Pending confirmation
          </p>
          <br />
          <button
            onClick={() => {
              setStep(1);
              setBooking({ date: null, time: '', name: '', email: '', phone: '', service: 'tarot', message: '' });
            }}
            className="mt-4 px-4 py-2 text-halo-cyan text-sm border border-halo-cyan/50 rounded-full hover:bg-halo-cyan/10"
          >
            Book Another
          </button>
        </div>
      )}
    </div>
  );
}
