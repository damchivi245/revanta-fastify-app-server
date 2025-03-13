import { FastifyInstance } from "fastify";
import userController from "../controllers/user.controller";
import { verifyToken, checkRole } from "../middlewares/authMiddleware";
import { IdParams } from "../types/types";
import { UpdateUserInput } from "../models/user.schema";

export default async function userRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (user) => {
      // Áp dụng xác thực JWT cho tất cả các API (trừ GET)
      user.addHook("preHandler", verifyToken);

      // 📌 GET Method
      user.get("/all", userController.getAllUsers);
      user.get("/user", userController.getUser);
      user.get("/:id", userController.getUserById);

      //📌 DELETE Method
      user.delete<{ Params: IdParams }>(
        "/:id/delete-image",
        { preHandler: [checkRole(["USER"])] },
        userController.deleteUserImageById
      );

      // 📌 PUT Method

      // 📌 PATCH Method
      user.patch<{ Params: IdParams; Body: UpdateUserInput }>(
        "/update/:id",
        { preHandler: [checkRole(["USER"])] },
        userController.updateUserById
      );
      user.patch<{ Params: IdParams }>(
        "/upload-avatar/:id",
        { preHandler: [checkRole(["USER", "ADMIN"])] },
        userController.updateUserImage
      );
    },
    { prefix: "/api/users" }
  );
}
