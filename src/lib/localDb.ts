import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'bookings.json');

export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  serviceId: string;
  date: string;
  endTime: string;
  duration: number;
  message: string;
  status: 'pending' | 'confirmed' | 'rejected';
  calendarEventId: string | null;
  createdAt: string;
  confirmedAt?: string;
  rejectedAt?: string;
  emailSent: boolean;
  smsSent: boolean;
  formattedDate: string;
  formattedTime: string;
}

interface Database {
  bookings: Booking[];
}

function ensureDbExists(): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ bookings: [] }, null, 2));
  }
}

function readDb(): Database {
  ensureDbExists();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

function writeDb(db: Database): void {
  ensureDbExists();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export const localDb = {
  // Get all bookings
  getAllBookings(): Booking[] {
    const db = readDb();
    return db.bookings;
  },

  // Get a single booking by ID
  getBooking(id: string): Booking | null {
    const db = readDb();
    return db.bookings.find(b => b.id === id) || null;
  },

  // Create a new booking
  createBooking(booking: Booking): Booking {
    const db = readDb();
    db.bookings.push(booking);
    writeDb(db);
    return booking;
  },

  // Update a booking
  updateBooking(id: string, updates: Partial<Booking>): Booking | null {
    const db = readDb();
    const index = db.bookings.findIndex(b => b.id === id);
    if (index === -1) return null;
    
    db.bookings[index] = { ...db.bookings[index], ...updates };
    writeDb(db);
    return db.bookings[index];
  },

  // Delete a booking
  deleteBooking(id: string): boolean {
    const db = readDb();
    const index = db.bookings.findIndex(b => b.id === id);
    if (index === -1) return false;
    
    db.bookings.splice(index, 1);
    writeDb(db);
    return true;
  },
};
