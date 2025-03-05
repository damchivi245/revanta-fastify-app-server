import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { BookingService } from "../services/booking.service";
import { BookingInput, verifyBookingOTPInput } from "../models/booking.schema";
import { IdParams } from "../types/types";

const fetchAllBookings = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  const result = await BookingService.getAllBookings();
  return reply.send(result);
};

const fetchBookingById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const result = await BookingService.getBookingById(id);
  return reply.send(result);
};

const fetchUserBookings = async (
  request: FastifyRequest<{ Params: { userId: string } }>,
  reply: FastifyReply
) => {
  const { userId } = request.params;
  const result = await BookingService.getUserBookings(userId);
  return reply.send(result);
};

const bookingCar = async (
  request: FastifyRequest<{ Body: BookingInput }>,
  reply: FastifyReply
) => {
  const result = await BookingService.bookingCar(request.body);
  return reply.send(result);
};

const verifyBookingOTP = async (
  request: FastifyRequest<{ Body: verifyBookingOTPInput }>,
  reply: FastifyReply
) => {
  const result = await BookingService.verifyBookingOTP(
    request.body.bookingId,
    request.body.otp
  );
  return reply.send(result);
};

const cancelBooking = async (
  request: FastifyRequest<{ Body: verifyBookingOTPInput }>,
  reply: FastifyReply
) => {
  const result = await BookingService.bookingCancel(request.body.bookingId);
  return reply.send(result);
};

const bookingController = {
  fetchAllBookings: tryCatchWrapper(fetchAllBookings),
  fetchBookingById: tryCatchWrapper(fetchBookingById),
  fetchUserBookings: tryCatchWrapper(fetchUserBookings),
  bookingCar: tryCatchWrapper(bookingCar),
  verifyBookingOTP: tryCatchWrapper(verifyBookingOTP),
  cancelBooking: tryCatchWrapper(cancelBooking),
};

export default bookingController;
