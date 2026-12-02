import type { Equipment, Room } from '../types';
 
export interface RoomFilters {
  /** Minimum number of seats; null means "no capacity filter". */
  capacity: number | null;
  /** Every selected item must be present in the room (AND). Empty array means "no equipment filter". */
  equipment: Equipment[];
}
 
/**
 * Pure room filter (F1 capacity, F2 equipment).
 * Blocked rooms are NOT removed here: they stay in the list and are rejected later by checkAvailability (AC3).
 * The input array is never modified.
 */
export function filterRooms(rooms: Room[], { capacity, equipment }: RoomFilters): Room[] {
  return rooms.filter((room) => {
    if (capacity !== null && room.capacity < capacity) return false; // F1: exact capacity is allowed
    return equipment.every((item) => room.equipment.includes(item)); // F2: all selected items required
  });
}
 