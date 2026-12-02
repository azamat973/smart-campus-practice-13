import type { CheckResult } from '../types';
import { parseTime } from './validate';
import { MAX_BOOKING_MINUTES } from '../data';

/**
 * MOCK LLM ADAPTER — no real model, no network, no secrets, no PII.
 * Produces a short, student-friendly explanation strictly derived from the
 * deterministic availability result. It never overrides the confirmed status.
 */

const MAX_LABEL_LENGTH = 100;
const MAX_REASON_LENGTH = 100;
const MAX_EXPLANATION_LENGTH = 300;
const MAX_SENTENCES = 2;

export type ReasonCode =
  | 'AVAILABLE'
  | 'INVALID_TIME'
  | 'PAST_TIME'
  | 'TOO_LONG'
  | 'BLOCKED'
  | 'OVERLAP'
  | 'NO_ROOM';

export interface ExplainInput {
  roomLabel: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: string;
  simulateError?: boolean;
  simulateTimeout?: boolean;
}

export interface ExplainOutput {
  explanation: string;
  isMock: true;
  isFallback?: boolean;
}

const FALLBACK: ExplainOutput = {
  explanation:
    'We could not generate a detailed explanation right now. Please rely on the confirmed status above.',
  isMock: true,
  isFallback: true,
};

/**
 * Map a deterministic CheckResult to a stable reason code without altering it.
 * Reads only `ok` and known message substrings produced by availability.ts.
 */
export function deriveReasonCode(result: CheckResult): ReasonCode {
  if (result.ok) return 'AVAILABLE';
  const m = result.message;
  if (m.startsWith('Please select a room')) return 'NO_ROOM';
  if (m.startsWith('The time range is invalid') || m.startsWith('Please enter valid start and end times') || m.startsWith('Please enter a valid current time')) return 'INVALID_TIME';
  if (m.startsWith('Start time must be after the current time')) return 'PAST_TIME';
  if (m.startsWith('Bookings cannot exceed')) return 'TOO_LONG';
  if (m.startsWith('This room is unavailable:') || m.startsWith('This room is currently blocked')) return 'BLOCKED';
  if (m.startsWith('Time overlaps with')) return 'OVERLAP';
  return 'NO_ROOM';
}

const EXPLANATIONS: Record<string, (label: string, start: string, end: string) => string> = {
  AVAILABLE: (label, start, end) =>
    `${label} is free from ${start} to ${end}. You can plan to use it for your slot.`,
  INVALID_TIME: () =>
    'The selected time values are not valid. Check the time fields and choose a start time earlier than the end time.',
  PAST_TIME: () =>
    'The start time is not after the current time. Choose a start time that comes after the current time.',
  TOO_LONG: () =>
    'This request is longer than the 120-minute limit. Shorten the time range to 120 minutes or less.',
  BLOCKED: (label) =>
    `${label} is currently blocked and cannot be booked. Try a different room.`,
  OVERLAP: (label) =>
    `${label} already has a booking during part of that time. Try a slot that starts when the current one ends.`,
  NO_ROOM: () => 'Please select a room before checking availability.',
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  const parts = trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return parts ? parts.length : 1;
}

function validateOutput(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MAX_EXPLANATION_LENGTH &&
    countSentences(trimmed) <= MAX_SENTENCES
  );
}

/**
 * Produce a mock explanation for an availability result.
 * All input is treated as untrusted. Any validation failure, simulated
 * error/timeout, or invalid output returns a safe fallback (AC3, AC4).
 */
export function explainAvailability(input: ExplainInput): ExplainOutput {
  try {
    if (
      !isNonEmptyString(input.roomLabel) ||
      input.roomLabel.length > MAX_LABEL_LENGTH ||
      !isNonEmptyString(input.reasonCode) ||
      input.reasonCode.length > MAX_REASON_LENGTH
    ) {
      return { ...FALLBACK };
    }

    const start = parseTime(input.startTime);
    const end = parseTime(input.endTime, true);
    if (start === null || end === null) {
      return { ...FALLBACK };
    }

    if (input.simulateError || input.simulateTimeout) {
      return { ...FALLBACK };
    }

    // The reason must agree with the confirmed status and the interval.
    if (typeof input.isAvailable !== 'boolean' ||
        input.isAvailable !== (input.reasonCode === 'AVAILABLE')) return { ...FALLBACK };
    const duration = end - start;
    if (input.reasonCode === 'AVAILABLE' && (duration <= 0 || duration > MAX_BOOKING_MINUTES)) return { ...FALLBACK };
    if (input.reasonCode === 'TOO_LONG' && duration <= MAX_BOOKING_MINUTES) return { ...FALLBACK };
    if (['OVERLAP', 'BLOCKED'].includes(input.reasonCode) && (duration <= 0 || duration > MAX_BOOKING_MINUTES)) return { ...FALLBACK };
    if (!Object.prototype.hasOwnProperty.call(EXPLANATIONS, input.reasonCode)) return { ...FALLBACK };
    const builder = EXPLANATIONS[input.reasonCode];
    if (!builder) {
      return { ...FALLBACK };
    }

    const raw = builder(input.roomLabel.trim(), input.startTime.trim(), input.endTime.trim());
    if (!validateOutput(raw)) {
      return { ...FALLBACK };
    }

    return { explanation: raw.trim(), isMock: true };
  } catch {
    return { ...FALLBACK };
  }
}
