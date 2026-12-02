import type { CheckResult, Room } from '../types';
import { MAX_BOOKING_MINUTES, MINUTES_PER_DAY } from '../data';
import { formatTime } from './validate';

/**
 * Validate a candidate booking interval against all acceptance criteria.
 * Pure function: does NOT mutate the room or its bookings (AC5).
 */
export function checkAvailability(
  start: number,
  end: number,
  currentTime: number,
  room: Room | null,
): CheckResult {
  if (!room) {
    return { ok: false, message: 'Please select a room first.' };
  }

  // AC1 — valid interval: 0 ≤ start < end ≤ 1440
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end > MINUTES_PER_DAY ||
    start >= end
  ) {
    return {
      ok: false,
      message: 'The time range is invalid. Use whole minutes between 00:00 and 24:00; the start time must be earlier than the end time.',
    };
  }

  // AC1 — start must be after the current time
  if (start <= currentTime) {
    return {
      ok: false,
      message: `Start time must be after the current time (${formatTime(currentTime)}).`,
    };
  }

  // AC2 — reject bookings longer than 120 minutes
  if (end - start > MAX_BOOKING_MINUTES) {
    return {
      ok: false,
      message: `Bookings cannot exceed ${MAX_BOOKING_MINUTES} minutes. Your request is ${end - start} minutes long.`,
    };
  }

  // AC3 — reject when the room is blocked
  if (room.blocked) {
    return {
      ok: false,
      message: room.blockedReason
        ? `This room is unavailable: ${room.blockedReason}`
        : 'This room is currently blocked and cannot be booked.',
    };
  }

  // AC4 — reject overlaps with existing bookings (touching endpoints allowed)
  const conflict = room.bookings.find(
    (b) => start < b.end && end > b.start,
  );
  if (conflict) {
    return {
      ok: false,
      message: `Time overlaps with "${conflict.title}" (${formatTime(conflict.start)}–${formatTime(conflict.end)}). Back-to-back slots are allowed.`,
    };
  }

  return {
    ok: true,
    message: `${room.name} is available from ${formatTime(start)} to ${formatTime(end)}.`,
  };
}
