import { FastifyInstance } from "fastify";
import bookingController from "../controllers/booking.controller";

export default async function bookingRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (booking) => {
      // 📌 GET Method
      booking.get("/", bookingController.fetchAllBookings);
      booking.get("/:id", bookingController.fetchBookingById);
      booking.get("/user/:id", bookingController.fetchUserBookings);

      // 📌 POST Method
      booking.post("/", bookingController.bookingCar);
      booking.post("/verify-otp", bookingController.verifyBookingOTP);

      //📌 PATCH Method

      //📌 DELETE Method
      booking.delete("/cancel", bookingController.cancelBooking);
    },
    { prefix: "/api/booking" }
  );
}
