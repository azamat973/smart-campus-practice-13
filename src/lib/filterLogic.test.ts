import { describe, it, expect } from 'vitest';
import { filterRooms } from './filterLogic';
import { sampleRooms } from '../data';
import type { Equipment, Room } from '../types';
 
// Small fictional fixture. Expected results come from the requirements (F1, F2, F3, F4), not from the code.
const make = (over: Partial<Room>): Room =>
  ({ id: 'x', name: 'Room', building: 'B', capacity: 10, equipment: [] as Equipment[], blocked: false, bookings: [], ...over });
 
const lab = make({ id: 'lab', name: 'Lab', capacity: 30, equipment: ['Computers', 'Projector', 'Whiteboard'] });
const hall = make({ id: 'hall', name: 'Hall', capacity: 120, equipment: ['Projector', 'Audio System'] });
const blocked = make({ id: 'blocked', name: 'Blocked', capacity: 12, equipment: ['Whiteboard'], blocked: true });
const study = make({ id: 'study', name: 'Study', capacity: 8, equipment: ['Whiteboard'] });
const rooms = [lab, hall, blocked, study];
const ids = (list: Room[]) => list.map((r) => r.id);
 
describe('F1 capacity filter', () => {
  it('exact capacity (30 for a 30-seat room) keeps the room', () => {
    expect(ids(filterRooms(rooms, { capacity: 30, equipment: [] }))).toEqual(['lab', 'hall']);
  });
  it('insufficient capacity (31 for a 30-seat room) removes the room', () => {
    expect(ids(filterRooms(rooms, { capacity: 31, equipment: [] }))).toEqual(['hall']);
  });
  it('null capacity means no capacity filter', () => {
    expect(ids(filterRooms(rooms, { capacity: null, equipment: [] }))).toEqual(['lab', 'hall', 'blocked', 'study']);
  });
});
 
describe('F2 equipment filter', () => {
  it('one item keeps only rooms that have it', () => {
    expect(ids(filterRooms(rooms, { capacity: null, equipment: ['Projector'] }))).toEqual(['lab', 'hall']);
  });
  it('several items need ALL of them (AND, not OR)', () => {
    expect(ids(filterRooms(rooms, { capacity: null, equipment: ['Computers', 'Projector'] }))).toEqual(['lab']);
  });
  it('capacity and equipment are combined', () => {
    expect(ids(filterRooms(rooms, { capacity: 100, equipment: ['Projector'] }))).toEqual(['hall']);
  });
});
 
describe('F3 blocked rooms and F4 empty result', () => {
  it('a blocked room is not removed by the filter (it is rejected later by availability, AC3)', () => {
    expect(ids(filterRooms(rooms, { capacity: null, equipment: ['Whiteboard'] }))).toContain('blocked');
  });
  it('sampleRooms r3 (blocked) is kept by the filter using the real Room.blocked field', () => {
    const r3 = sampleRooms.find((r) => r.id === 'r3')!;
    expect(r3.blocked).toBe(true);
    expect(filterRooms(sampleRooms, { capacity: null, equipment: ['Whiteboard'] }).map((r) => r.id)).toContain('r3');
  });
  it('no matching room gives an empty list (empty state)', () => {
    expect(filterRooms(rooms, { capacity: 150, equipment: [] })).toEqual([]);
    expect(filterRooms(rooms, { capacity: null, equipment: ['Computers', 'Audio System'] })).toEqual([]);
  });
});
 
describe('data is not changed', () => {
  it('returns a new array and leaves the input rooms unchanged', () => {
    const input = Object.freeze(rooms.map((r) => Object.freeze({ ...r })));
    const snapshot = JSON.stringify(input);
    const result = filterRooms(input as Room[], { capacity: 30, equipment: ['Projector'] });
    expect(result).not.toBe(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});