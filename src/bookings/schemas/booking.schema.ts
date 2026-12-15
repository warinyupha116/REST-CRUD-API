import { z } from 'zod';

const BookingFieldsSchema = z.strictObject({
  room: z.string().trim().min(1).max(20),
  bookingCode: z.string().trim().min(1).max(20),
  bookedBy: z.string().trim().min(1).max(100),
  date: z.iso.date({
    error: 'date must be in YYYY-MM-DD format',
  }),
  startHour: z.coerce.number().int().min(8).max(20),
  hours: z.coerce.number().int().min(1).max(4),
});

export const BookingScheduleSchema = z
  .strictObject({
    startHour: z.number().int().min(8).max(20),
    hours: z.number().int().min(1).max(4),
  })
  .refine((data) => data.startHour + data.hours <= 20, {
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  });

export const CreateBookingSchema = BookingFieldsSchema.refine(
  (data) => data.startHour + data.hours <= 20,
  {
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  },
);

export const UpdateBookingSchema = BookingFieldsSchema.partial()
  .strict()
  .refine(
    (data) =>
      data.startHour === undefined ||
      data.hours === undefined ||
      data.startHour + data.hours <= 20,
    {
      message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
      path: ['hours'],
    },
  )
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  });

export const QueryBookingsSchema = z.strictObject({
  room: z.string().trim().min(1).max(20).optional(),
  date: z.iso.date({ error: 'date must be in YYYY-MM-DD format' }).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchBookingsSchema = z.strictObject({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
