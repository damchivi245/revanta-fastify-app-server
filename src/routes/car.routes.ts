import { FastifyInstance } from "fastify";
import carController from "../controllers/car.controller";

export default async function carRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (car) => {
      // 📌 GET Method
      car.get("/all", carController.getAllCars);
      car.get("/:id", carController.getCarById);
      car.get("/", carController.getCars);

      // 📌 POST Method
      car.post("/", carController.createUser);

      //📌 PATCH Method
      // car.patch("/:id", carController.updateCarById);
      // car.patch("/upload-model/:id", carController.updateCarModel3d);
      car.patch("/upload-image/:id", carController.updateCarImage);

      //📌 DELETE Method
      car.delete("/:id", carController.deleteCarById);
      car.delete("/delete-model", carController.deleteCarModel3d);
    },
    { prefix: "/api/cars" }
  );
}
