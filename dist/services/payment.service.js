"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const client_1 = require("@prisma/client");
const payment_schema_1 = require("../models/payment.schema");
const response_1 = require("../utils/response");
const prisma = new client_1.PrismaClient();
// 📌 Fetch All Payments
const getAllPayments = () => __awaiter(void 0, void 0, void 0, function* () {
    const payments = yield prisma.payment.findMany();
    if (payments.length === 0) {
        return (0, response_1.createResponse)(false, "Data is empty");
    }
    return (0, response_1.createResponse)(true, "Fetch all payments successfully", payments);
});
// 📌 Fetch user payments by ID
const getUserPayments = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const payments = yield prisma.payment.findMany({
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
        return (0, response_1.createResponse)(false, "Data is empty");
    }
    return (0, response_1.createResponse)(true, "Fetch user payments successfully", payments);
});
// 📌 Fetch Payment by ID
const getPaymentById = (paymentId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield prisma.payment.findUnique({
        where: { id: paymentId },
    });
    if (!payment) {
        return (0, response_1.createResponse)(false, "Payment not found");
    }
    return (0, response_1.createResponse)(true, "Fetch payment successfully", payment);
});
// 📌 Create Payment
const createPayment = (paymentData) => __awaiter(void 0, void 0, void 0, function* () {
    // Validate dữ liệu đầu vào
    const validatedData = payment_schema_1.paymentSchema.parse(paymentData);
    return yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Kiểm tra xem booking có tồn tại không
        const booking = yield tx.booking.findUnique({
            where: { id: validatedData.bookingId },
        });
        console.log("Check booking", booking);
        if (!booking) {
            throw new Error("Booking not found!");
        }
        // Nếu booking chưa được xác nhận, xóa nó và dừng transaction
        if (booking.status !== "CONFIRMED") {
            yield tx.payment.deleteMany({
                where: { bookingId: validatedData.bookingId },
            });
            yield tx.booking.delete({
                where: { id: validatedData.bookingId },
            });
            throw new Error("Booking is not confirmed and has been removed!");
        }
        // Kiểm tra xem booking đã có payment chưa
        const existingPayment = yield tx.payment.findUnique({
            where: { bookingId: validatedData.bookingId },
        });
        if (existingPayment) {
            return (0, response_1.createResponse)(false, "Payment already exists for this booking!", null);
        }
        // Tạo thanh toán mới
        const payment = yield tx.payment.create({
            data: {
                bookingId: validatedData.bookingId,
                amount: validatedData.amount,
                status: "PENDING",
                method: validatedData.method,
                userId: booking.userId, // Assuming `userId` is available in the `booking` object
            },
        });
        return (0, response_1.createResponse)(true, "Payment created successfully!", payment);
    }));
});
const refundPayment = (paymentId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield prisma.payment.findUnique({
        where: { id: paymentId },
    });
    if (!payment) {
        return (0, response_1.createResponse)(false, "Payment not found!");
    }
    if (payment.status === "COMPLETED") {
        return (0, response_1.createResponse)(false, "Payment has been completed!");
    }
    const updatedPayment = yield prisma.payment.update({
        where: { id: paymentId },
        data: { status: "REFUNDED" },
    });
    return (0, response_1.createResponse)(true, "Payment deleted successfully!", updatedPayment);
});
const cancelPayment = (paymentId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield prisma.payment.findUnique({
        where: { id: paymentId },
    });
    if (!payment) {
        return (0, response_1.createResponse)(false, "Payment not found!");
    }
    if (payment.status === "COMPLETED") {
        return (0, response_1.createResponse)(false, "Payment has been completed!");
    }
    const updatedPayment = yield prisma.payment.update({
        where: { id: paymentId },
        data: { status: "FAILED" },
    });
    return (0, response_1.createResponse)(true, "Payment deleted successfully!", updatedPayment);
});
exports.PaymentService = {
    createPayment,
    getUserPayments,
    getAllPayments,
    getPaymentById,
    refundPayment,
    cancelPayment,
};
