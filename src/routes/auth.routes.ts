import { FastifyInstance } from "fastify";
import authController from "../controllers/auth.controller";
import { verifyToken } from "../middlewares/authMiddleware";

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (auth) => {
      // 📌 GET Method
      auth.get(
        "/me",
        {
          preHandler: verifyToken,
        },
        authController.getUserByToken
      );

      // 📌 POST Method
      auth.post("/register", authController.registerUser);
      auth.post("/login", authController.loginUser);
      auth.post("/logout", authController.logoutUser);

      auth.post("/verify-otp", authController.verifyOTP);
      auth.post("/refresh-token", authController.refreshToken);
    },
    { prefix: "/api" }
  );
}
