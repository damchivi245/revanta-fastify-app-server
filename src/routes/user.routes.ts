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

      //   auth.post("/login", userController);
    },
    { prefix: "/api/users" }
  );
}
