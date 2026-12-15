import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import {
  CreateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  UpdateBookingSchema,
  type CreateBookingDto,
  type QueryBookingsDto,
  type SearchBookingsDto,
  type UpdateBookingDto,
} from './schemas/booking.schema.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller('v1/bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema)) query: QueryBookingsDto,
  ) {
    return this.bookingsService.findAll(query);
  }

  // ต้องอยู่ก่อน @Get(':id') เสมอ
  @Get('search')
  search(
    @Query(new ZodValidationPipe(SearchBookingsSchema))
    query: SearchBookingsDto,
  ) {
    return this.bookingsService.search(query.q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) dto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.remove(id);
  }
}
