import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import { sampleRooms } from '../data';
import type { Room } from '../types';

const CURRENT_TIME = 540;

const availableRoom: Room = sampleRooms.find((r) => r.id === 'r1')!;
const blockedRoom: Room = sampleRooms.find((r) => r.id === 'r3')!;

function cloneRoom(room: Room): Room {
  return {
    ...room,
    equipment: [...room.equipment],
    bookings: room.bookings.map((b) => ({ ...b })),
  };
}

describe('checkAvailability — AC1: valid interval and past-time rejection', () => {
  it('rejects a start time that is not after the current time', () => {
    const r = checkAvailability(500, 560, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('after the current time');
  });

  it('rejects a reversed interval (start >= end)', () => {
    const r = checkAvailability(700, 660, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('start time must be earlier');
  });
});

describe('checkAvailability — AC2: maximum 120 minutes', () => {
  it('rejects a 121-minute duration', () => {
    const r = checkAvailability(600, 721, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('cannot exceed 120');
  });

  it('accepts exactly 120 minutes when no overlap', () => {
    const r = checkAvailability(600, 720, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(true);
    expect(r.message).not.toContain('cannot exceed');
  });
});

describe('checkAvailability — AC3: blocked room rejected', () => {
  it('rejects a blocked room regardless of time validity', () => {
    const r = checkAvailability(660, 720, CURRENT_TIME, blockedRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('unavailable');
  });
});

describe('checkAvailability — AC4: overlap rejected, touching allowed', () => {
  it('rejects an interval overlapping an existing booking', () => {
    const r = checkAvailability(580, 620, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('overlaps');
  });

  it('accepts touching endpoints (end == booking.start) with no overlap', () => {
    const r = checkAvailability(600, 720, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(true);
    expect(r.message).not.toContain('overlaps');
  });
});

describe('checkAvailability — AC5: fixtures are not mutated', () => {
  it('does not mutate the room or its bookings after a check', () => {
    const snapshot = cloneRoom(availableRoom);
    checkAvailability(580, 620, CURRENT_TIME, availableRoom);
    expect(availableRoom.bookings).toEqual(snapshot.bookings);
    expect(availableRoom.blocked).toBe(snapshot.blocked);
    expect(availableRoom.bookings.length).toBe(snapshot.bookings.length);
  });

  it('sampleRooms remain unchanged after exercising every rejection path', () => {
    const before = JSON.stringify(sampleRooms);
    checkAvailability(500, 560, CURRENT_TIME, availableRoom);
    checkAvailability(700, 660, CURRENT_TIME, availableRoom);
    checkAvailability(600, 721, CURRENT_TIME, availableRoom);
    checkAvailability(660, 720, CURRENT_TIME, blockedRoom);
    checkAvailability(580, 620, CURRENT_TIME, availableRoom);
    expect(JSON.stringify(sampleRooms)).toBe(before);
  });
});

describe('checkAvailability — AC6: clear feedback message', () => {
  it('returns a non-empty, human-readable message on every path', () => {
    const cases = [
      checkAvailability(500, 560, CURRENT_TIME, availableRoom),
      checkAvailability(700, 660, CURRENT_TIME, availableRoom),
      checkAvailability(600, 721, CURRENT_TIME, availableRoom),
      checkAvailability(660, 720, CURRENT_TIME, blockedRoom),
      checkAvailability(580, 620, CURRENT_TIME, availableRoom),
      checkAvailability(600, 720, CURRENT_TIME, availableRoom),
      checkAvailability(null as unknown as number, 720, CURRENT_TIME, availableRoom),
    ];
    cases.forEach((c) => {
      expect(c.message.length).toBeGreaterThan(10);
    });
  });
});

// Pre-Practice 13 baseline cleanup: preserve the existing 121-minute feedback.
describe('whole-minute and end-of-day boundaries', () => {
  it('rejects fractional start times', () => {
    expect(checkAvailability(600.5, 660, CURRENT_TIME, availableRoom).ok).toBe(false);
  });
  it('rejects fractional end times', () => {
    expect(checkAvailability(600, 660.5, CURRENT_TIME, availableRoom).ok).toBe(false);
  });
  it('rejects non-finite times', () => {
    expect(checkAvailability(NaN, 660, CURRENT_TIME, availableRoom).ok).toBe(false);
    expect(checkAvailability(600, Infinity, CURRENT_TIME, availableRoom).ok).toBe(false);
  });
  it('accepts midnight as the end of a free slot', () => {
    expect(checkAvailability(1320, 1440, CURRENT_TIME, availableRoom).ok).toBe(true);
  });
  it('rejects times after midnight or midnight as the start', () => {
    expect(checkAvailability(1380, 1441, CURRENT_TIME, availableRoom).ok).toBe(false);
    expect(checkAvailability(1440, 1440, CURRENT_TIME, availableRoom).ok).toBe(false);
  });
});
