import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { BookingService } from "../services/booking.service";
import { BookingInput } from "../models/booking.schema";

const bookingCar = async (
  request: FastifyRequest<{ Body: BookingInput }>,
  reply: FastifyReply
) => {
  const result = await BookingService.bookingCar(request.body);
  return reply.send(result);
};

const bookingController = {
  bookingCar: tryCatchWrapper(bookingCar),
};

export default bookingController;
