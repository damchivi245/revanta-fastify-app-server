"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyBookingOTPSchema = exports.createBookingSchema = void 0;
const zod_1 = require("zod");
exports.createBookingSchema = zod_1.z
    .object({
    // id: z.string().uuid(),
    carId: zod_1.z.string().uuid(),
    pickUp: zod_1.z.string(),
    startDate: zod_1.z
        .string()
        .transform((val) => new Date(val))
        .refine((date) => date >= new Date(), {
        message: "startDate cannot be in the past",
    }),
    endDate: zod_1.z.string().transform((val) => new Date(val)),
})
    .refine((data) => data.endDate > data.startDate, {
    message: "endDate must be greater than startDate",
    path: ["endDate"],
});
exports.verifyBookingOTPSchema = zod_1.z.object({
    bookingId: zod_1.z.string().uuid(),
    otp: zod_1.z.string(),
});
