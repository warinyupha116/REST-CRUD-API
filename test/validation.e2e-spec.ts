import { INestApplication, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import request from 'supertest';
import { BooksModule } from '../src/books/books.module.js';
import { BookingsModule } from '../src/bookings/bookings.module.js';
import {
  INITIAL_BOOKINGS,
  type Booking,
} from '../src/bookings/bookings.data.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { Prisma } from '../src/generated/prisma/client.js';

function createPrismaStub() {
  let bookings = [...INITIAL_BOOKINGS];

  return {
    booking: {
      findMany: vi.fn(
        async (
          args: {
            where?: { room?: string; date?: string };
            skip?: number;
            take?: number;
          } = {},
        ) => {
          const filtered = bookings.filter(
            (booking) =>
              (!args.where?.room || booking.room === args.where.room) &&
              (!args.where?.date || booking.date === args.where.date),
          );
          const start = args.skip ?? 0;
          return filtered.slice(
            start,
            args.take === undefined ? undefined : start + args.take,
          );
        },
      ),
      findUnique: vi.fn(
        async ({ where: { id } }: { where: { id: number } }) =>
          bookings.find((booking) => booking.id === id) ?? null,
      ),
      create: vi.fn(async ({ data }: { data: Omit<Booking, 'id'> }) => {
        if (
          bookings.some((booking) => booking.bookingCode === data.bookingCode)
        ) {
          throw new Prisma.PrismaClientKnownRequestError(
            'Unique constraint failed',
            {
              code: 'P2002',
              clientVersion: '7.10.1',
              meta: { target: ['bookingCode'] },
            },
          );
        }
        const created = {
          id: Math.max(...bookings.map((booking) => booking.id)) + 1,
          ...data,
        };
        bookings.push(created);
        return created;
      }),
      update: vi.fn(
        async ({
          where: { id },
          data,
        }: {
          where: { id: number };
          data: Partial<Omit<Booking, 'id'>>;
        }) => {
          const index = bookings.findIndex((booking) => booking.id === id);
          bookings[index] = { ...bookings[index], ...data };
          return bookings[index];
        },
      ),
      delete: vi.fn(async ({ where: { id } }: { where: { id: number } }) => {
        const index = bookings.findIndex((booking) => booking.id === id);
        if (index === -1) {
          throw new Prisma.PrismaClientKnownRequestError(
            'Record to delete does not exist',
            {
              code: 'P2025',
              clientVersion: '7.10.1',
            },
          );
        }
        return bookings.splice(index, 1)[0];
      }),
    },
  };
}

describe('Zod validation (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const prismaStub = createPrismaStub();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [BooksModule, BookingsModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaStub)
      .compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  const expectValidationError = (body: unknown) => {
    expect(body).toMatchObject({
      statusCode: 400,
      message: expect.any(String),
      errors: expect.arrayContaining([
        expect.objectContaining({
          field: expect.any(String),
          message: expect.any(String),
        }),
      ]),
    });
  };

  it('applies defaults when listing books', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/books')
      .expect(200);

    expect(response.body.meta).toMatchObject({ page: 1, limit: 10 });
  });

  it('returns the standard error shape for invalid book queries and bodies', async () => {
    for (const response of await Promise.all([
      request(app.getHttpServer()).get('/v1/books?page=0'),
      request(app.getHttpServer()).get('/v1/books/search'),
      request(app.getHttpServer()).patch('/v1/books/1').send({}),
      request(app.getHttpServer()).patch('/v1/books/1').send({ id: 99 }),
    ])) {
      expect(response.status).toBe(400);
      expectValidationError(response.body);
    }
  });

  it('does not let a client choose a book ID when creating a book', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/books')
      .send({
        id: 99,
        title: 'Safe ID',
        author: 'Tester',
        category: 'programming',
        price: 250,
        year: 2567,
      })
      .expect(201);

    expect(response.body.id).not.toBe(99);
  });

  it('validates booking create, query, search, and empty update input', async () => {
    for (const response of await Promise.all([
      request(app.getHttpServer()).get('/v1/bookings?room='),
      request(app.getHttpServer()).get('/v1/bookings?page=0'),
      request(app.getHttpServer()).get('/v1/bookings?limit=51'),
      request(app.getHttpServer()).get('/v1/bookings/search'),
      request(app.getHttpServer()).post('/v1/bookings').send({
        id: 99,
        room: 'R302',
        bookingCode: 'BK-0099',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 10,
        hours: 2,
      }),
      request(app.getHttpServer()).post('/v1/bookings').send({
        room: 'R302',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 10,
        hours: 2,
      }),
      request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R'.repeat(21),
          bookingCode: 'BK-0100',
          bookedBy: 'Tester',
          date: '2026-12-08',
          startHour: 10,
          hours: 2,
        }),
      request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R302',
          bookingCode: 'B'.repeat(21),
          bookedBy: 'Tester',
          date: '2026-12-08',
          startHour: 10,
          hours: 2,
        }),
      request(app.getHttpServer())
        .post('/v1/bookings')
        .send({
          room: 'R302',
          bookingCode: 'BK-0101',
          bookedBy: 'N'.repeat(101),
          date: '2026-12-08',
          startHour: 10,
          hours: 2,
        }),
      request(app.getHttpServer()).post('/v1/bookings').send({
        room: 'R302',
        bookingCode: 'BK-0102',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 21,
        hours: 1,
      }),
      request(app.getHttpServer()).post('/v1/bookings').send({
        room: 'R302',
        bookingCode: 'BK-0098',
        bookedBy: 'Tester',
        date: '2026-02-30',
        startHour: 10,
        hours: 2,
      }),
      request(app.getHttpServer()).post('/v1/bookings').send({
        room: 'R302',
        bookingCode: 'BK-0097',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 18,
        hours: 4,
      }),
      request(app.getHttpServer()).patch('/v1/bookings/1').send({}),
      request(app.getHttpServer()).patch('/v1/bookings/1').send({ id: 99 }),
    ])) {
      expect(response.status).toBe(400);
      expectValidationError(response.body);
    }
  });

  it('rejects a partial update that makes the booking end after 20:00', async () => {
    const response = await request(app.getHttpServer())
      .patch('/v1/bookings/2')
      .send({ startHour: 18 });

    expect(response.status).toBe(400);
    expectValidationError(response.body);
  });

  it('returns 409 with field details for a duplicate booking code', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R302',
        bookingCode: 'BK-0001',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 10,
        hours: 2,
      })
      .expect(409);

    expect(response.body.errors).toContainEqual({
      field: 'bookingCode',
      message: 'bookingCode must be unique',
    });
  });

  it('returns 404 when a booking does not exist', async () => {
    await request(app.getHttpServer()).get('/v1/bookings/999').expect(404);
    await request(app.getHttpServer()).delete('/v1/bookings/999').expect(404);
  });

  it('allows a booking that ends exactly at 20:00', async () => {
    await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R302',
        bookingCode: 'BK-0096',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 18,
        hours: 2,
      })
      .expect(201);
  });

  it('accepts the documented maximum lengths for booking fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R'.repeat(20),
        bookingCode: 'B'.repeat(20),
        bookedBy: 'N'.repeat(100),
        date: '2026-12-08',
        startHour: 16,
        hours: 4,
      })
      .expect(201);

    expect(response.body.room).toHaveLength(20);
    expect(response.body.bookingCode).toHaveLength(20);
    expect(response.body.bookedBy).toHaveLength(100);
  });

  it('uses the booking list defaults and applies pagination', async () => {
    const defaultPage = await request(app.getHttpServer())
      .get('/v1/bookings')
      .expect(200);
    const secondPage = await request(app.getHttpServer())
      .get('/v1/bookings?page=2&limit=1')
      .expect(200);

    expect(defaultPage.body).toHaveLength(4);
    expect(secondPage.body).toHaveLength(1);
    expect(secondPage.body[0].id).toBe(2);
  });

  it('keeps valid booking creation and filtered listing functional', async () => {
    const created = await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({
        room: 'R302',
        bookingCode: 'BK-0095',
        bookedBy: 'Tester',
        date: '2026-12-08',
        startHour: 10,
        hours: 2,
      })
      .expect(201);

    expect(created.body).toMatchObject({
      room: 'R302',
      bookedBy: 'Tester',
      date: '2026-12-08',
    });

    const listed = await request(app.getHttpServer())
      .get('/v1/bookings?room=R302&date=2026-12-08')
      .expect(200);

    expect(listed.body).toContainEqual(created.body);
  });
});
