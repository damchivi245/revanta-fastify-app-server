import { FastifyInstance } from "fastify";
import { checkRole, verifyToken } from "../middlewares/authMiddleware";

import { IdParams } from "../types/types";
import { CreateCarInput, UpdateCarInput } from "../models/car.schema";
import carController from "../controllers/car.controller";

export default async function carRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (car) => {
      // 📌 GET Method (Không yêu cầu xác thực)
      car.get("/:id", carController.getCarById);
      car.get("/", carController.getCars);

      // 📌 POST Method (Chỉ Admin mới có thể thêm xe)
      car.post<{ Body: CreateCarInput }>(
        "/",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.createCar
      );

      //📌 PATCH Method (Chỉ Admin mới có thể cập nhật)
      car.patch<{ Params: IdParams; Body: UpdateCarInput }>(
        "/:id",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.updateCarById
      );
      car.patch<{ Params: IdParams }>(
        "/:id/upload-model",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.updateCarModel3d
      );
      car.patch<{ Params: IdParams }>(
        "/:id/upload-image",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.updateCarImage
      );

      //📌 DELETE Method (Chỉ Admin mới có thể xóa)
      car.delete<{ Params: IdParams }>(
        "/:id",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.deleteCarById
      );
      car.delete<{ Params: IdParams }>(
        "/:id/delete-image",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.deleteCarImage
      );
      car.delete<{ Params: IdParams }>(
        "/:id/delete-model",
        { preHandler: [verifyToken, checkRole(["ADMIN"])] },
        carController.deleteCarModel3d
      );
    },
    { prefix: "/api/cars" }
  );
}
