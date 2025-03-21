import { FastifyInstance } from "fastify";
import paymentController from "../controllers/payment.controller";
import { verifyToken } from "../middlewares/authMiddleware";

export default async function paymentRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (payment) => {
      payment.addHook("preHandler", verifyToken);
      // 📌 GET Method
      payment.get("/", paymentController.getAllPayments);
      payment.get("/user-payments", paymentController.getUserPayments);
      payment.get("/:paymentId", paymentController.getPaymentById);

      // 📌 POST Method
      payment.post("/", paymentController.createPayment);
      payment.post("/refund/:paymentId", paymentController.refundPayment);
      payment.post("/cancel/:paymentId", paymentController.cancelPayment);
      //📌 PATCH Method

      //📌 DELETE Method
    },
    { prefix: "/api/payment" }
  );
}
