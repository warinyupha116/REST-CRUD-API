export interface Booking {
  id: number;
  room: string;
  bookingCode: string;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
}

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 1,
    room: 'R301',
    bookingCode: 'BK-0001',
    bookedBy: 'สมชาย ใจดี',
    date: '2026-12-05',
    startHour: 9,
    hours: 2,
  },
  {
    id: 2,
    room: 'R302',
    bookingCode: 'BK-0002',
    bookedBy: 'Alice Johnson',
    date: '2026-12-05',
    startHour: 13,
    hours: 3,
  },
  {
    id: 3,
    room: 'R401',
    bookingCode: 'BK-0003',
    bookedBy: 'กนกวรรณ พูนสุข',
    date: '2026-12-06',
    startHour: 10,
    hours: 1,
  },
  {
    id: 4,
    room: 'R402',
    bookingCode: 'BK-0004',
    bookedBy: 'Bob Smith',
    date: '2026-12-07',
    startHour: 15,
    hours: 2,
  },
];
