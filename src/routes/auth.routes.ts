import { FastifyInstance } from "fastify";
import authController from "../controllers/auth.controller";

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (auth) => {
      /**
       * 📌 POST Method
       */
      auth.post("/register", authController.registerUser);
      auth.post("/login", authController.loginUser);
      auth.post("/verify-otp", authController.verifyOTP);
      auth.post("/refresh-token", authController.refreshToken);
    },
    { prefix: "/api" }
  );
}
