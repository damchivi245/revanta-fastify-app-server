import { PrismaClient } from "@prisma/client";
import { CreatePaymentInput, paymentSchema } from "../models/payment.schema";
import { createResponse } from "../utils/response";
const prisma = new PrismaClient();

// 📌 Fetch All Payments
const getAllPayments = async () => {
  const payments = await prisma.payment.findMany();
  if (payments.length === 0) {
    return createResponse(false, "Data is empty");
  }
  return createResponse(true, "Fetch all payments successfully", payments);
};

// 📌 Fetch user payments by ID
const getUserPayments = async (userId: string) => {
  const payments = await prisma.payment.findMany({
    where: { booking: { userId } },
    select: {
      id: true,
      amount: true,
      method: true,
      status: true,
      booking: {
        select: {
          pickUp: true,
          startDate: true,
          endDate: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
              email: true,
              address: true,
            },
          },
          car: {
            select: {
              name: true,
              image: true,
              model3d: true,
              price: true,
            },
          },
        },
      },
      createdAt: true,
    },
  });
  if (payments.length === 0) {
    return createResponse(false, "Data is empty");
  }
  return createResponse(true, "Fetch user payments successfully", payments);
};

// 📌 Fetch Payment by ID
const getPaymentById = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });
  if (!payment) {
    return createResponse(false, "Payment not found");
  }
  return createResponse(true, "Fetch payment successfully", payment);
};
// 📌 Create Payment
const createPayment = async (paymentData: CreatePaymentInput) => {
  // Validate dữ liệu đầu vào
  const validatedData = paymentSchema.parse(paymentData);

  return await prisma.$transaction(async (tx) => {
    // Kiểm tra xem booking có tồn tại không
    const booking = await tx.booking.findUnique({
      where: { id: validatedData.bookingId },
    });

    console.log("Check booking", booking);

    if (!booking) {
      throw new Error("Booking not found!");
    }

    // Nếu booking chưa được xác nhận, xóa nó và dừng transaction
    if (booking.status !== "CONFIRMED") {
      await tx.payment.deleteMany({
        where: { bookingId: validatedData.bookingId },
      });

      await tx.booking.delete({
        where: { id: validatedData.bookingId },
      });

      throw new Error("Booking is not confirmed and has been removed!");
    }

    // Kiểm tra xem booking đã có payment chưa
    const existingPayment = await tx.payment.findUnique({
      where: { bookingId: validatedData.bookingId },
    });

    if (existingPayment) {
      return createResponse(
        false,
        "Payment already exists for this booking!",
        null
      );
    }

    // Tạo thanh toán mới
    const payment = await tx.payment.create({
      data: {
        bookingId: validatedData.bookingId,
        amount: validatedData.amount,
        status: "PENDING",
        method: validatedData.method,
        userId: booking.userId, // Assuming `userId` is available in the `booking` object
      },
    });

    return createResponse(true, "Payment created successfully!", payment);
  });
};

const refundPayment = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    return createResponse(false, "Payment not found!");
  }

  if (payment.status === "COMPLETED") {
    return createResponse(false, "Payment has been completed!");
  }

  const updatedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "REFUNDED" },
  });

  return createResponse(true, "Payment deleted successfully!", updatedPayment);
};

const cancelPayment = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });
  if (!payment) {
    return createResponse(false, "Payment not found!");
  }
  if (payment.status === "COMPLETED") {
    return createResponse(false, "Payment has been completed!");
  }
  const updatedPayment = await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "FAILED" },
  });

  return createResponse(true, "Payment deleted successfully!", updatedPayment);
};

export const PaymentService = {
  createPayment,
  getUserPayments,
  getAllPayments,
  getPaymentById,
  refundPayment,
  cancelPayment,
};
