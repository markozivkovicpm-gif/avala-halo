'use client';

import { useState, useEffect } from 'react';
import { SiteConfig, AvailabilitySettings } from '@/types/siteConfig';

interface Props {
  config: SiteConfig;
  onSave: (updates: Partial<SiteConfig>) => Promise<void>;
  saving: boolean;
}

const DAYS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function AvailabilityEditor({ config, onSave, saving }: Props) {
  const [availability, setAvailability] = useState<AvailabilitySettings>(config.availability);
  const [newBlockedDate, setNewBlockedDate] = useState('');

  useEffect(() => {
    setAvailability(config.availability);
  }, [config]);

  const toggleDay = (day: number) => {
    const newDays = availability.workingDays.includes(day)
      ? availability.workingDays.filter(d => d !== day)
      : [...availability.workingDays, day].sort();
    setAvailability({ ...availability, workingDays: newDays });
  };

  const addBlockedDate = () => {
    if (newBlockedDate && !availability.blockedDates.includes(newBlockedDate)) {
      setAvailability({
        ...availability,
        blockedDates: [...availability.blockedDates, newBlockedDate].sort(),
      });
      setNewBlockedDate('');
    }
  };

  const removeBlockedDate = (date: string) => {
    setAvailability({
      ...availability,
      blockedDates: availability.blockedDates.filter(d => d !== date),
    });
  };

  const handleSave = () => {
    onSave({ availability });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-cinzel text-xl text-white mb-2">Availability Settings</h2>
        <p className="text-text-blue/60 text-sm">Configure when you&apos;re available for bookings</p>
      </div>

      {/* Working Days */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Working Days</h3>
        <div className="grid grid-cols-7 gap-2">
          {DAYS.map((day) => (
            <button
              key={day.value}
              onClick={() => toggleDay(day.value)}
              className={`py-3 rounded-lg text-center text-sm font-medium transition-all ${
                availability.workingDays.includes(day.value)
                  ? 'bg-halo-cyan text-bg-deep'
                  : 'bg-white/5 text-text-blue/50 hover:bg-white/10'
              }`}
            >
              {day.label.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {/* Working Hours */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Working Hours</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Start Time</label>
            <input
              type="time"
              value={availability.workingHours.start}
              onChange={(e) => setAvailability({
                ...availability,
                workingHours: { ...availability.workingHours, start: e.target.value }
              })}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">End Time</label>
            <input
              type="time"
              value={availability.workingHours.end}
              onChange={(e) => setAvailability({
                ...availability,
                workingHours: { ...availability.workingHours, end: e.target.value }
              })}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Break Time */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Break Time (Optional)</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Break Start</label>
            <input
              type="time"
              value={availability.breakTime?.start || ''}
              onChange={(e) => setAvailability({
                ...availability,
                breakTime: { start: e.target.value, end: availability.breakTime?.end || '' }
              })}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-blue/70 text-sm mb-2">Break End</label>
            <input
              type="time"
              value={availability.breakTime?.end || ''}
              onChange={(e) => setAvailability({
                ...availability,
                breakTime: { start: availability.breakTime?.start || '', end: e.target.value }
              })}
              className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Slot Duration */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Time Slot Settings</h3>
        <div>
          <label className="block text-text-blue/70 text-sm mb-2">Slot Duration (minutes)</label>
          <select
            value={availability.slotDuration}
            onChange={(e) => setAvailability({ ...availability, slotDuration: parseInt(e.target.value) })}
            className="w-full bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          >
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes (1 hour)</option>
            <option value={90}>90 minutes</option>
            <option value={120}>120 minutes (2 hours)</option>
          </select>
        </div>
      </div>

      {/* Blocked Dates */}
      <div className="border border-white/10 rounded-lg p-4 space-y-4">
        <h3 className="font-cinzel text-lg text-halo-cyan">Blocked Dates</h3>
        <p className="text-text-blue/60 text-sm">Add dates when you&apos;re unavailable (holidays, vacations, etc.)</p>
        
        <div className="flex gap-2">
          <input
            type="date"
            value={newBlockedDate}
            onChange={(e) => setNewBlockedDate(e.target.value)}
            className="flex-1 bg-bg-deep border border-white/20 rounded-lg px-4 py-3 text-text-blue focus:border-halo-cyan focus:outline-none"
          />
          <button
            onClick={addBlockedDate}
            className="px-4 py-2 rounded-lg bg-halo-cyan/20 text-halo-cyan hover:bg-halo-cyan/30 transition-all"
          >
            Add
          </button>
        </div>

        {availability.blockedDates.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {availability.blockedDates.map((date) => (
              <span
                key={date}
                className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full text-sm text-text-blue"
              >
                {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                <button
                  onClick={() => removeBlockedDate(date)}
                  className="text-red-400 hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 rounded-lg bg-halo-cyan text-bg-deep font-semibold hover:shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all duration-300 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
