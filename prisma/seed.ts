import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set before seeding the database');
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

const bookings = [
  {
    id: 1,
    room: 'R301',
    bookingCode: 'BK-0001',
    bookedBy: 'Somchai Jaidee',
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
    bookedBy: 'Kanokwan Poonsuk',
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
  {
    id: 5,
    room: 'R301',
    bookingCode: 'BK-0005',
    bookedBy: 'Nina Brown',
    date: '2026-12-08',
    startHour: 8,
    hours: 4,
  },
  {
    id: 6,
    room: 'R302',
    bookingCode: 'BK-0006',
    bookedBy: 'David Chen',
    date: '2026-12-08',
    startHour: 14,
    hours: 2,
  },
  {
    id: 7,
    room: 'R401',
    bookingCode: 'BK-0007',
    bookedBy: 'Maria Garcia',
    date: '2026-12-09',
    startHour: 11,
    hours: 3,
  },
  {
    id: 8,
    room: 'R402',
    bookingCode: 'BK-0008',
    bookedBy: 'James Wilson',
    date: '2026-12-09',
    startHour: 16,
    hours: 4,
  },
  {
    id: 9,
    room: 'R301',
    bookingCode: 'BK-0009',
    bookedBy: 'Priya Patel',
    date: '2026-12-10',
    startHour: 10,
    hours: 2,
  },
  {
    id: 10,
    room: 'R302',
    bookingCode: 'BK-0010',
    bookedBy: 'Alex Kim',
    date: '2026-12-10',
    startHour: 12,
    hours: 4,
  },
];

try {
  for (const booking of bookings) {
    await prisma.booking.upsert({
      where: { id: booking.id },
      update: booking,
      create: booking,
    });
  }
} finally {
  await prisma.$disconnect();
}
