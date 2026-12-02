import type { Equipment, Room } from './types';

export const ALL_EQUIPMENT: Equipment[] = ['Computers', 'Projector', 'Whiteboard', 'Audio System'];

export const MINUTES_PER_DAY = 1440;
export const MAX_BOOKING_MINUTES = 120;

export const sampleRooms: Room[] = [
  {
    id: 'r1',
    name: 'Engineering Lab 101',
    building: 'Tech Hall',
    capacity: 30,
    equipment: ['Computers', 'Projector', 'Whiteboard'],
    blocked: false,
    bookings: [
      { start: 540, end: 600, title: 'Intro to Circuits', bookedBy: 'Dr. Chen' },
      { start: 720, end: 780, title: 'Robotics Workshop', bookedBy: 'Prof. Lee' },
      { start: 900, end: 960, title: 'Senior Project Review', bookedBy: 'Dr. Patel' },
    ],
  },
  {
    id: 'r2',
    name: 'Lecture Hall A',
    building: 'Main Building',
    capacity: 120,
    equipment: ['Projector', 'Audio System'],
    blocked: false,
    bookings: [
      { start: 600, end: 660, title: 'Calculus II', bookedBy: 'Prof. Garcia' },
      { start: 840, end: 900, title: 'Physics Seminar', bookedBy: 'Dr. Wong' },
    ],
  },
  {
    id: 'r3',
    name: 'Conference Room 204',
    building: 'Admin Block',
    capacity: 12,
    equipment: ['Whiteboard'],
    blocked: true,
    blockedReason: 'Under maintenance until further notice',
    bookings: [],
  },
  {
    id: 'r4',
    name: 'Library Study Room B',
    building: 'Central Library',
    capacity: 8,
    equipment: ['Whiteboard'],
    blocked: false,
    bookings: [
      { start: 480, end: 540, title: 'Group Study – Algorithms', bookedBy: 'Student Council' },
      { start: 780, end: 840, title: 'Thesis Discussion', bookedBy: 'Grad Office' },
    ],
  },
  {
    id: 'r5',
    name: 'Innovation Studio',
    building: 'Innovation Center',
    capacity: 25,
    equipment: ['Projector', 'Whiteboard', 'Audio System'],
    blocked: false,
    bookings: [
      { start: 660, end: 720, title: 'Design Thinking', bookedBy: 'Prof. Adams' },
      { start: 1020, end: 1080, title: 'Startup Pitch Night', bookedBy: 'Entrepreneurship Club' },
    ],
  },
];
