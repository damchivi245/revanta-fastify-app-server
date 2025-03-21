import { PrismaClient } from "@prisma/client";
import { BookingInput, createBookingSchema } from "../models/booking.schema";
import { createResponse } from "../utils/response";
import { sendOTP } from "../utils/emailService";
import { hashOTP } from "../utils/hash";

const prisma = new PrismaClient();

// 📌 Fetch All Booking
const getAllBookings = async () => {
  const exclude = (model: any, keys: string[]) => {
    return Object.fromEntries(
      Object.keys(model.fields).map((key) => [key, !keys.includes(key)])
    );
  };

  const bookings = await prisma.booking.findMany({
    select: exclude(prisma.booking, ["otp", "otpExpires"]),
  });

  if (bookings.length === 0) {
    return createResponse(false, "Data is empty", null);
  }
  return createResponse(true, "Fetch All Booking Successfully", bookings);
};
// 📌 Fetch booking by ID
const getBookingById = async (bookingId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      status: true,
      startDate: true,
      endDate: true,
      pickUp: true,
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          address: true,
        },
      },
      car: {
        select: {
          name: true,
          price: true,
          colors: true,
          brand: true,
          model: true,
          year: true,
        },
      },
    },
  });
  if (!booking) {
    throw new Error("Booking not found");
  }

  return createResponse(true, "Fetched Booking successfully", booking);
};

// 📌 Fetch Bookings By User ID
const getUserBookings = async (userId: string) => {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      status: true,
      car: {
        select: {
          name: true,
          brand: true,
          price: true,
          colors: true,
          model: true,
          year: true,
        },
      },
    },
  });
  if (bookings.length === 0) {
    return createResponse(false, "List is empty", null);
  }
  return createResponse(true, `Fetch bookings user successfully`, bookings);
};

// 📌 Create Booking
const bookingCar = async (bookingData: BookingInput, userId: string) => {
  const validatedData = createBookingSchema.parse(bookingData);

  // Kiểm tra user tồn tại
  const userExist = await prisma.user.findFirst({
    where: { id: userId },
  });
  if (!userExist) {
    throw new Error("User not found");
  }

  return await prisma.$transaction(async (tx) => {
    // Kiểm tra xe có bị đặt trùng không
    const existingBooking = await tx.booking.findFirst({
      where: {
        carId: validatedData.carId,
        AND: [
          { startDate: { lte: new Date(validatedData.endDate) } },
          { endDate: { gte: new Date(validatedData.startDate) } },
        ],
      },
    });

    if (existingBooking) {
      throw new Error("This car has been booked during this time period!");
    }

    // Tạo OTP (6 chữ số)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // OTP hết hạn sau 5 phút

    // Tạo đơn đặt xe nhưng chưa xác nhận
    const booking = await tx.booking.create({
      data: {
        userId: userId,
        carId: validatedData.carId,
        pickUp: validatedData.pickUp,
        startDate: new Date(validatedData.startDate),
        endDate: new Date(validatedData.endDate),
        otp: hashOTP(otp),
        otpExpires,
        status: "PENDING", // Đơn hàng chưa được xác nhận
      },
    });

    // Gửi OTP qua email
    await sendOTP(userExist.email, otp);

    return createResponse(
      true,
      "Please check your email to confirm your order!",
      booking
    );
  });
};

// 📌 Verify OTP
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
    await prisma.booking.delete({
      where: { id: bookingId },
    });
    throw new Error("OTP code is invalid or expired!");
  }

  // Cập nhật trạng thái đơn đặt
  const updateBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CONFIRMED", otp: null, otpExpires: null },
  });

  return createResponse(true, "Confirmation successful!", updateBooking);
};

// 📌 Cancel Booking
const bookingCancel = async (bookingId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking || booking.status === "CANCELLED") {
    throw new Error("Invalid order !");
  }

  const bookingUpdate = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  return createResponse(true, "Booking cancelled successfully!", bookingUpdate);
};

export const BookingService = {
  getAllBookings,
  getBookingById,
  getUserBookings,
  bookingCar,
  verifyBookingOTP,
  bookingCancel,
};
