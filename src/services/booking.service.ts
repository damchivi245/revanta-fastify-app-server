import { PrismaClient } from "@prisma/client";
import { BookingInput, createBookingSchema } from "../models/booking.schema";
import { createResponse } from "../utils/response";
import { sendOTP } from "../utils/emailService";
import { IdParams } from "../types/types";
import { hashOTP } from "../utils/hash";

const prisma = new PrismaClient();

const bookingCar = async (bookingData: BookingInput) => {
  const validatedData = createBookingSchema.parse(bookingData);

  const existingBooking = await prisma.booking.findFirst({
    where: {
      carId: validatedData.carId,
      OR: [
        {
          startDate: new Date(validatedData.startDate),
          endDate: new Date(validatedData.endDate),
        },
      ],
    },
  });

  if (existingBooking) {
    createResponse(
      false,
      "This car has been booked during this time period!",
      null
    );
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

  const booking = await prisma.booking.create({
    data: {
      userId: validatedData.userId,
      carId: validatedData.carId,
      startDate: new Date(validatedData.startDate),
      endDate: new Date(validatedData.endDate),
      otp: hashOTP(otp),
      otpExpires,
    },
  });

  await sendOTP(validatedData.email, otp, otpExpires);

  return createResponse(
    true,
    "Please check your email to confirm your order!",
    booking
  );
};

const verifyBookingOTP = async (bookingId: string, otp: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });
  if (
    !booking ||
    booking.otp !== hashOTP(otp) ||
    !booking.otpExpires ||
    new Date() > booking.otpExpires
  ) {
    return createResponse(false, "OTP code is invalid or expired!", null);
  }

  // Cập nhật trạng thái đơn đặt
  const updateBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CONFIRMED", otp: null, otpExpires: null },
  });

  return createResponse(true, "Confirmation successful!", updateBooking);
};

const bookingCancel = async (bookingId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking || booking.status === "CANCELLED") {
    return createResponse(false, "Đơn đặt không hợp lệ!", null);
  }

  const bookingUpdate = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  return createResponse(true, "Đã hủy đặt xe thành công!", bookingUpdate);
};

export const BookingService = { bookingCar, verifyBookingOTP, bookingCancel };
