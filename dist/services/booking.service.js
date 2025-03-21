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
exports.BookingService = void 0;
const client_1 = require("@prisma/client");
const booking_schema_1 = require("../models/booking.schema");
const response_1 = require("../utils/response");
const emailService_1 = require("../utils/emailService");
const hash_1 = require("../utils/hash");
const prisma = new client_1.PrismaClient();
// 📌 Fetch All Booking
const getAllBookings = () => __awaiter(void 0, void 0, void 0, function* () {
    const exclude = (model, keys) => {
        return Object.fromEntries(Object.keys(model.fields).map((key) => [key, !keys.includes(key)]));
    };
    const bookings = yield prisma.booking.findMany({
        select: exclude(prisma.booking, ["otp", "otpExpires"]),
    });
    if (bookings.length === 0) {
        return (0, response_1.createResponse)(false, "Data is empty", null);
    }
    return (0, response_1.createResponse)(true, "Fetch All Booking Successfully", bookings);
});
// 📌 Fetch booking by ID
const getBookingById = (bookingId) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma.booking.findUnique({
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
    return (0, response_1.createResponse)(true, "Fetched Booking successfully", booking);
});
// 📌 Fetch Bookings By User ID
const getUserBookings = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const bookings = yield prisma.booking.findMany({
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
        return (0, response_1.createResponse)(false, "List is empty", null);
    }
    return (0, response_1.createResponse)(true, `Fetch bookings user successfully`, bookings);
});
// 📌 Create Booking
const bookingCar = (bookingData, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const validatedData = booking_schema_1.createBookingSchema.parse(bookingData);
    // Kiểm tra user tồn tại
    const userExist = yield prisma.user.findFirst({
        where: { id: userId },
    });
    if (!userExist) {
        throw new Error("User not found");
    }
    return yield prisma.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Kiểm tra xe có bị đặt trùng không
        const existingBooking = yield tx.booking.findFirst({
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
        const booking = yield tx.booking.create({
            data: {
                userId: userId,
                carId: validatedData.carId,
                pickUp: validatedData.pickUp,
                startDate: new Date(validatedData.startDate),
                endDate: new Date(validatedData.endDate),
                otp: (0, hash_1.hashOTP)(otp),
                otpExpires,
                status: "PENDING", // Đơn hàng chưa được xác nhận
            },
        });
        // Gửi OTP qua email
        yield (0, emailService_1.sendOTP)(userExist.email, otp);
        return (0, response_1.createResponse)(true, "Please check your email to confirm your order!", booking);
    }));
});
// 📌 Verify OTP
const verifyBookingOTP = (bookingId, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma.booking.findUnique({
        where: { id: bookingId },
    });
    if (!booking ||
        booking.otp !== (0, hash_1.hashOTP)(otp) ||
        !booking.otpExpires ||
        new Date() > booking.otpExpires) {
        yield prisma.booking.delete({
            where: { id: bookingId },
        });
        throw new Error("OTP code is invalid or expired!");
    }
    // Cập nhật trạng thái đơn đặt
    const updateBooking = yield prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CONFIRMED", otp: null, otpExpires: null },
    });
    return (0, response_1.createResponse)(true, "Confirmation successful!", updateBooking);
});
// 📌 Cancel Booking
const bookingCancel = (bookingId) => __awaiter(void 0, void 0, void 0, function* () {
    const booking = yield prisma.booking.findUnique({
        where: { id: bookingId },
    });
    if (!booking || booking.status === "CANCELLED") {
        throw new Error("Invalid order !");
    }
    const bookingUpdate = yield prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" },
    });
    return (0, response_1.createResponse)(true, "Booking cancelled successfully!", bookingUpdate);
});
exports.BookingService = {
    getAllBookings,
    getBookingById,
    getUserBookings,
    bookingCar,
    verifyBookingOTP,
    bookingCancel,
};
