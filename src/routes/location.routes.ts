import { FastifyInstance } from "fastify";
import locationController from "../controllers/location.controller";
import { checkRole, verifyToken } from "../middlewares/authMiddleware";
import { CreateLocationInput, UpdateLocationInput } from "../models/car.schema";
import { IdParams } from "../types/types";

export default async function locationRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (location) => {
      // Áp dụng xác thực JWT cho tất cả các API (trừ GET)
      location.addHook("preHandler", verifyToken);

      // 📌 GET Method
      location.get("/all", locationController.getAllLocations);

      // 📌 POST Method
      location.post<{ Body: CreateLocationInput }>(
        "/",
        { preHandler: [checkRole(["ADMIN"])] },
        locationController.createLocation
      );

      //📌 PATCH Method
      location.patch<{ Params: IdParams; Body: UpdateLocationInput }>(
        "/:id",
        { preHandler: [checkRole(["ADMIN"])] },
        locationController.updateLocationById
      );

      //📌 DELETE Method
      location.delete<{ Params: IdParams }>(
        "/:id",
        { preHandler: [checkRole(["ADMIN"])] },
        locationController.deleteLocationById
      );
    },
    { prefix: "/api/locations" }
  );
}
