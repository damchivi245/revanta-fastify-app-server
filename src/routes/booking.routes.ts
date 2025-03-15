import { FastifyInstance } from "fastify";
import bookingController from "../controllers/booking.controller";
import { checkRole, verifyToken } from "../middlewares/authMiddleware";
import { BookingInput, verifyBookingOTPInput } from "../models/booking.schema";

export default async function bookingRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (booking) => {
      booking.addHook("preHandler", verifyToken);
      // 📌 GET Method
      booking.get("/", bookingController.fetchAllBookings);
      booking.get("/:id", bookingController.fetchBookingById);
      booking.get("/user/:id", bookingController.fetchUserBookings);

      // 📌 POST Method
      booking.post<{ Body: BookingInput }>(
        "/",
        { preHandler: [checkRole(["USER"])] },
        bookingController.bookingCar
      );
      booking.post("/verify-otp", bookingController.verifyBookingOTP);

      //📌 PATCH Method

      //📌 DELETE Method
      booking.delete<{ Body: verifyBookingOTPInput }>(
        "/cancel",
        { preHandler: [checkRole(["USER"])] },
        bookingController.cancelBooking
      );
    },
    { prefix: "/api/bookings" }
  );
}
