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
    where: { booking: { userId } }, // Chỉ lấy payment thuộc về user đó
    select: {
      id: true,
      amount: true,
      method: true,
      status: true,
      createdAt: true,
    },
  });
  if (payments.length === 0) {
    return createResponse(false, "Data is empty");
  }
  return createResponse(true, "Fetch user payments successfully", payments);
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

    if (!booking) {
      throw new Error("Booking not found!");
    }

    // Kiểm tra xem booking đã có payment chưa (vì bookingId là unique)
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
      },
    });

    return createResponse(true, "Payment created successfully!", payment);
  });
};

export const PaymentService = {
  createPayment,
  getUserPayments,
  getAllPayments,
};
