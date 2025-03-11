import { FastifyInstance } from "fastify";
import userController from "../controllers/user.controller";

export default async function userRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (user) => {
      /**
       * 📌 GET Method
       */
      user.get("/all", userController.getAllUsers);
      user.get("/user", userController.getUser);
      user.get("/:id", userController.getUserById);

      /**
       * 📌 DELETE Method
       */
      user.delete("/:id/delete-image", userController.deleteUserImageById);

      /**
       * 📌 PATCH Method
       */
      user.patch("/:id", userController.updateUserById);
      user.patch("/upload-avatar/:id", userController.updateUserImage);
    },
    { prefix: "/api/users" }
  );
}
