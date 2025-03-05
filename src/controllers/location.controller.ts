import {
  CreateLocationInput,
  UpdateLocationInput,
} from "./../models/car.schema";
import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { LocationService } from "../services/location.service";
import { IdParams } from "../types/types";

const getAllLocations = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  const result = await LocationService.getAllLocations();
  return reply.send(result);
};

const createLocation = async (
  request: FastifyRequest<{ Body: CreateLocationInput }>,
  reply: FastifyReply
) => {
  const result = await LocationService.createLocation(request.body);
  return reply.send(result);
};

const deleteLocationById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await LocationService.deleteLocationById(id);
  return reply.send(result);
};

const updateLocationById = async (
  request: FastifyRequest<{ Params: IdParams; Body: UpdateLocationInput }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await LocationService.updateLocationById(id, request.body);
  return reply.send(result);
};

const locationController = {
  getAllLocations: tryCatchWrapper(getAllLocations),
  createLocation: tryCatchWrapper(createLocation),
  deleteLocationById: tryCatchWrapper(deleteLocationById),
  updateLocationById: tryCatchWrapper(updateLocationById),
};

export default locationController;
