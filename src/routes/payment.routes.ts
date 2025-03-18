import { FastifyInstance } from "fastify";
import paymentController from "../controllers/payment.controller";
import { verifyToken } from "../middlewares/authMiddleware";

export default async function paymentRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (payment) => {
      payment.addHook("preHandler", verifyToken);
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
