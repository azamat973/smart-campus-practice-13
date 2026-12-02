export interface Booking {
  start: number; // minutes from midnight
  end: number; // minutes from midnight
  title: string;
  bookedBy: string;
}

export type Equipment = 'Computers' | 'Projector' | 'Whiteboard' | 'Audio System';

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  equipment: Equipment[];
  blocked: boolean;
  blockedReason?: string;
  bookings: Booking[];
}

export type CheckResult =
  | { ok: true; message: string }
  | { ok: false; message: string };
