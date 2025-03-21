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
const tryCatchWrapper_1 = require("../utils/tryCatchWrapper");
const booking_service_1 = require("../services/booking.service");
const fetchAllBookings = (_request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield booking_service_1.BookingService.getAllBookings();
    return reply.code(201).send(result);
});
const fetchBookingById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield booking_service_1.BookingService.getBookingById(id);
    return reply.code(201).send(result);
});
const fetchUserBookings = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = request.params;
    const result = yield booking_service_1.BookingService.getUserBookings(userId);
    return reply.code(201).send(result);
});
const bookingCar = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.user;
    const result = yield booking_service_1.BookingService.bookingCar(request.body, id);
    return reply.code(201).send(result);
});
const verifyBookingOTP = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield booking_service_1.BookingService.verifyBookingOTP(request.body.bookingId, request.body.otp);
    return reply.code(201).send(result);
});
const cancelBooking = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield booking_service_1.BookingService.bookingCancel(request.body.bookingId);
    return reply.code(201).send(result);
});
const bookingController = {
    fetchAllBookings: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(fetchAllBookings)),
    fetchBookingById: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(fetchBookingById)),
    fetchUserBookings: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(fetchUserBookings)),
    bookingCar: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(bookingCar)),
    verifyBookingOTP: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(verifyBookingOTP)),
    cancelBooking: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(cancelBooking)),
};
exports.default = bookingController;
