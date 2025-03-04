import { FastifyInstance } from "fastify";
import bookingController from "../controllers/booking.controller";

export default async function bookingRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (booking) => {
      // 📌 GET Method

      // 📌 POST Method
      booking.post("/", bookingController.bookingCar);

      //📌 PATCH Method

      //📌 DELETE Method
    },
    { prefix: "/api/booking" }
  );
}
