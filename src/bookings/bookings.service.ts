import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreateBookingDto,
  QueryBookingsDto,
  UpdateBookingDto,
} from './schemas/booking.schema.js';
import { BookingScheduleSchema } from './schemas/booking.schema.js';
import { validateWithZod } from '../common/pipes/zod-validation.pipe.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: QueryBookingsDto) {
    const where = {
      ...(query.room ? { room: query.room } : {}),
      ...(query.date ? { date: query.date } : {}),
    };
    const start = (query.page - 1) * query.limit;
    return this.prisma.booking.findMany({
      where,
      skip: start,
      take: query.limit,
      orderBy: { id: 'asc' },
    });
  }

  async search(q: string) {
    const keyword = q.trim().toLowerCase();
    const bookings = await this.prisma.booking.findMany();
    return bookings.filter((item) =>
      item.bookedBy.toLowerCase().includes(keyword),
    );
  }

  async findOne(id: number) {
    const found = await this.prisma.booking.findUnique({ where: { id } });
    if (!found) {
      throw new NotFoundException(`Booking with id "${id}" not found`);
    }
    return found;
  }

  async create(dto: CreateBookingDto) {
    try {
      return await this.prisma.booking.create({ data: dto });
    } catch (error) {
      this.throwForDuplicateBookingCode(error);
      throw error;
    }
  }

  async update(id: number, dto: UpdateBookingDto) {
    const existing = await this.findOne(id);
    const updated = { ...existing, ...dto };
    validateWithZod(
      { startHour: updated.startHour, hours: updated.hours },
      BookingScheduleSchema,
    );

    try {
      return await this.prisma.booking.update({ where: { id }, data: dto });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        this.throwForDuplicateBookingCode(error);
      }
      this.throwForMissingBooking(error, id);
      throw error;
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      this.throwForMissingBooking(error, id);
      throw error;
    }
  }

  private throwForDuplicateBookingCode(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException({
        statusCode: 409,
        message: 'bookingCode already exists',
        errors: [
          {
            field: 'bookingCode',
            message: 'bookingCode must be unique',
          },
        ],
      });
    }
  }

  private throwForMissingBooking(error: unknown, id: number): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException(`Booking with id "${id}" not found`);
    }
  }
}
