import { FastifyInstance } from "fastify";
import paymentController from "../controllers/payment.controller";

export default async function paymentRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (payment) => {
      // 📌 GET Method
      payment.get("/", paymentController.getAllPayments);
      payment.get("/:id", paymentController.getUserPayments);

      // 📌 POST Method
      payment.post("/", paymentController.createPayment);

      //📌 PATCH Method

      //📌 DELETE Method
    },
    { prefix: "/api/payment" }
  );
}
