import { z } from "zod";

export const createBookingSchema = z
  .object({
    carId: z.string().uuid(),
    userId: z.string().uuid(),
    startDate: z
      .string()
      .transform((val) => new Date(val))
      .refine((date) => date >= new Date(), {
        message: "startDate cannot be in the past",
      }),
    endDate: z.string().transform((val) => new Date(val)),
    email: z.string().email(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "endDate must be greater than startDate",
    path: ["endDate"],
  });

export const verifyBookingOTPSchema = z.object({
  bookingId: z.string().uuid(),
  otp: z.string(),
});

export type BookingInput = z.infer<typeof createBookingSchema>;
export type verifyBookingOTPInput = z.infer<typeof verifyBookingOTPSchema>;
