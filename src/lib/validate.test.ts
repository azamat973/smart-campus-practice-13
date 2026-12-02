import { describe, it, expect } from 'vitest';
import { formatTime, parseTime, getNextPreset } from './validate';

describe('time parsing and quick presets', () => {
  it('accepts 24:00 only for an end time', () => {
    expect(parseTime('24:00')).toBe(null);
    expect(parseTime('24:00', true)).toBe(1440);
    expect(formatTime(1440)).toBe('24:00');
  });
  it('rejects out-of-range clock values even for an end time', () => {
    expect(parseTime('24:01', true)).toBe(null);
    expect(parseTime('25:00', true)).toBe(null);
    expect(parseTime('23:60', true)).toBe(null);
  });
  it('parses valid ordinary times', () => {
    expect(parseTime('00:00')).toBe(0);
    expect(parseTime('23:59', true)).toBe(1439);
    expect(parseTime('09:00')).toBe(540);
  });
  it('starts after now even at a quarter-hour boundary', () => {
    expect(getNextPreset(540, 60)).toEqual({ start: 555, end: 615 });
  });
  it('rounds up when now is between quarter hours', () => {
    expect(getNextPreset(541, 90)).toEqual({ start: 555, end: 645 });
  });
  it('allows a full preset ending at midnight', () => {
    expect(getNextPreset(1319, 120)).toEqual({ start: 1320, end: 1440 });
  });
  it('does not shorten presets that cannot fit before midnight', () => {
    expect(getNextPreset(1380, 60)).toBe(null);
    expect(getNextPreset(1439, 60)).toBe(null);
  });
  it('rejects invalid preset inputs', () => {
    expect(getNextPreset(-1, 60)).toBe(null);
    expect(getNextPreset(540.5, 60)).toBe(null);
    expect(getNextPreset(540, 0)).toBe(null);
    expect(getNextPreset(540, 121)).toBe(null);
  });
});
