import { FastifyInstance } from "fastify";
import locationController from "../controllers/location.controller";

export default async function locationRoutes(fastify: FastifyInstance) {
  fastify.register(
    async (location) => {
      // 📌 GET Method
      location.get("/all", locationController.getAllLocations);

      // 📌 POST Method
      location.post("/", locationController.createLocation);

      //📌 PATCH Method
      location.patch("/:id", locationController.updateLocationById);

      //📌 DELETE Method
      location.delete("/:id", locationController.deleteLocationById);
    },
    { prefix: "/api/locations" }
  );
}
