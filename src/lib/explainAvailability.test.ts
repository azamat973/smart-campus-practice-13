import { describe, it, expect } from 'vitest';
import { explainAvailability, deriveReasonCode } from './explainAvailability';
import { checkAvailability } from './availability';
import { sampleRooms } from '../data';
import type { CheckResult } from '../types';

const CURRENT_TIME = 540;
const availableRoom = sampleRooms.find((r) => r.id === 'r1')!;

const baseInput = {
  roomLabel: 'Engineering Lab 101',
  startTime: '10:00',
  endTime: '11:00',
  isAvailable: true,
  reasonCode: 'AVAILABLE',
};

function countSentences(text: string): number {
  const parts = text.trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  return parts ? parts.length : 1;
}

describe('AC1 — availability rules are untouched', () => {
  it('checkAvailability still returns the original deterministic result for a free slot', () => {
    const r = checkAvailability(600, 720, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(true);
    expect(r.message).toContain('available from 10:00 to 12:00');
  });

  it('checkAvailability still rejects an overlap', () => {
    const r = checkAvailability(580, 620, CURRENT_TIME, availableRoom);
    expect(r.ok).toBe(false);
    expect(r.message).toContain('overlaps');
  });
});

describe('AC2 — content rules: explanations match the deterministic status', () => {
  it('produces a positive explanation when available', () => {
    const out = explainAvailability(baseInput);
    expect(out.isMock).toBe(true);
    expect(out.isFallback).toBeUndefined();
    expect(out.explanation).toContain('free');
    expect(out.explanation).toContain('10:00');
  });

  it('produces a negative explanation for OVERLAP without inventing booking details', () => {
    const out = explainAvailability({
      ...baseInput,
      isAvailable: false,
      reasonCode: 'OVERLAP',
    });
    expect(out.explanation).toContain('booking during part');
    expect(out.explanation).not.toMatch(/Dr\.|Prof\.|title/);
  });

  it('produces a negative explanation for BLOCKED', () => {
    const out = explainAvailability({
      ...baseInput,
      roomLabel: 'Conference Room 204',
      isAvailable: false,
      reasonCode: 'BLOCKED',
    });
    expect(out.explanation).toContain('blocked');
  });

  it('never contradicts isAvailable', () => {
    const avail = explainAvailability(baseInput);
    const blocked = explainAvailability({ ...baseInput, isAvailable: false, reasonCode: 'BLOCKED' });
    expect(avail.explanation).not.toContain('blocked');
    expect(blocked.explanation).not.toContain('free from');
  });

  it('produces at most 2 sentences and at most 300 characters', () => {
    const codes = ['AVAILABLE', 'INVALID_TIME', 'PAST_TIME', 'TOO_LONG', 'BLOCKED', 'OVERLAP', 'NO_ROOM'];
    codes.forEach((reasonCode) => {
      const out = explainAvailability({ ...baseInput, reasonCode, isAvailable: reasonCode === 'AVAILABLE' });
      expect(out.explanation.length).toBeLessThanOrEqual(300);
      expect(countSentences(out.explanation)).toBeLessThanOrEqual(2);
    });
  });
});

describe('AC3 — input validation rejects untrusted data', () => {
  it('rejects an empty roomLabel', () => {
    const out = explainAvailability({ ...baseInput, roomLabel: '' });
    expect(out.isFallback).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });

  it('rejects a roomLabel longer than 100 chars', () => {
    const out = explainAvailability({ ...baseInput, roomLabel: 'x'.repeat(101) });
    expect(out.isFallback).toBe(true);
  });

  it('rejects an empty reasonCode', () => {
    const out = explainAvailability({ ...baseInput, reasonCode: '' });
    expect(out.isFallback).toBe(true);
  });

  it('rejects a reasonCode longer than 100 chars', () => {
    const out = explainAvailability({ ...baseInput, reasonCode: 'y'.repeat(101) });
    expect(out.isFallback).toBe(true);
  });

  it('rejects malformed start time (25:00)', () => {
    const out = explainAvailability({ ...baseInput, startTime: '25:00' });
    expect(out.isFallback).toBe(true);
  });

  it('rejects malformed end time (09:5)', () => {
    const out = explainAvailability({ ...baseInput, endTime: '09:5' });
    expect(out.isFallback).toBe(true);
  });

  it('rejects non-numeric time (abc)', () => {
    const out = explainAvailability({ ...baseInput, startTime: 'abc' });
    expect(out.isFallback).toBe(true);
  });
});

describe('AC4 — safe fallback on error/timeout', () => {
  it('returns a safe fallback when simulateError is true', () => {
    const out = explainAvailability({ ...baseInput, simulateError: true });
    expect(out.isFallback).toBe(true);
    expect(out.isMock).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });

  it('returns a safe fallback when simulateTimeout is true', () => {
    const out = explainAvailability({ ...baseInput, simulateTimeout: true });
    expect(out.isFallback).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });

  it('returns a safe fallback for an unknown reasonCode', () => {
    const out = explainAvailability({ ...baseInput, reasonCode: 'NUKE' });
    expect(out.isFallback).toBe(true);
  });
});

describe('AC5 — output always carries isMock and a non-empty explanation', () => {
  it('happy path output has isMock true and non-empty explanation', () => {
    const out = explainAvailability(baseInput);
    expect(out.isMock).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });

  it('fallback output has isMock true and non-empty explanation', () => {
    const out = explainAvailability({ ...baseInput, simulateError: true });
    expect(out.isMock).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });
});

describe('deriveReasonCode maps CheckResult without altering it', () => {
  it('maps an available result to AVAILABLE', () => {
    const r: CheckResult = { ok: true, message: 'Engineering Lab 101 is available from 10:00 to 12:00.' };
    expect(deriveReasonCode(r)).toBe('AVAILABLE');
  });

  it('maps an overlap message to OVERLAP', () => {
    const r: CheckResult = { ok: false, message: 'Time overlaps with "Intro to Circuits" (09:00–10:00). Back-to-back slots are allowed.' };
    expect(deriveReasonCode(r)).toBe('OVERLAP');
  });

  it('maps a blocked message to BLOCKED', () => {
    const r: CheckResult = { ok: false, message: 'This room is unavailable: Under maintenance.' };
    expect(deriveReasonCode(r)).toBe('BLOCKED');
  });

  it('leaves the original result object unchanged', () => {
    const r: CheckResult = { ok: true, message: 'Engineering Lab 101 is available from 10:00 to 12:00.' };
    const snapshot = JSON.stringify(r);
    deriveReasonCode(r);
    expect(JSON.stringify(r)).toBe(snapshot);
  });
});

describe('mock explanation consistency and midnight support', () => {
  it('falls back if AVAILABLE contradicts a rejected request', () => {
    expect(explainAvailability({ ...baseInput, isAvailable: false }).isFallback).toBe(true);
  });
  it('falls back if a rejection reason contradicts an available request', () => {
    expect(explainAvailability({ ...baseInput, reasonCode: 'BLOCKED' }).isFallback).toBe(true);
  });
  it('does not describe an oversized or reversed interval as available', () => {
    expect(explainAvailability({ ...baseInput, endTime: '12:01' }).isFallback).toBe(true);
    expect(explainAvailability({ ...baseInput, endTime: '09:00' }).isFallback).toBe(true);
  });
  it('does not claim TOO_LONG for a duration within the limit', () => {
    expect(explainAvailability({ ...baseInput, isAvailable: false, reasonCode: 'TOO_LONG' }).isFallback).toBe(true);
  });
  it('explains a valid slot ending at 24:00', () => {
    const out = explainAvailability({ ...baseInput, startTime: '22:00', endTime: '24:00' });
    expect(out.isFallback).toBeUndefined();
    expect(out.explanation).toContain('24:00');
  });
  it('rejects 24:00 as a start time', () => {
    expect(explainAvailability({ ...baseInput, startTime: '24:00', endTime: '24:00' }).isFallback).toBe(true);
  });
  it('maps malformed input feedback to INVALID_TIME', () => {
    expect(deriveReasonCode({ ok: false, message: 'Please enter valid start and end times in HH:MM format.' })).toBe('INVALID_TIME');
    expect(deriveReasonCode({ ok: false, message: 'Please enter a valid current time in HH:MM format.' })).toBe('INVALID_TIME');
  });
  it('maps overlap independently of words in a booking title', () => {
    expect(deriveReasonCode({ ok: false, message: 'Time overlaps with "blocked room workshop" (09:00–10:00).' })).toBe('OVERLAP');
  });
  it('rejects inherited object keys as reason codes', () => {
    expect(explainAvailability({ ...baseInput, isAvailable: false, reasonCode: 'toString' }).isFallback).toBe(true);
  });
});
