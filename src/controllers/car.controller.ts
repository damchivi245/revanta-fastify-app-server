import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CarService } from "../services/car.service";
import { IdParams } from "../types/types";
import { CreateCarInput, UpdateCarInput } from "../models/car.schema";
import { MultipartFile } from "@fastify/multipart";

const getAllCars = async (_request: FastifyRequest, reply: FastifyReply) => {
  const result = await CarService.getAllCars();
  return reply.send(result);
};

const getCarById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.getCarById(id);
  return reply.send(result);
};

const getCars = async (
  request: FastifyRequest<{ Querystring: CreateCarInput }>,
  reply: FastifyReply
) => {
  const { name, brand, model, year, price } = request.query;

  if (!name && !brand && !model && !year && !price) {
    return reply
      .status(400)
      .send({ success: false, message: "Missing search parameters" });
  }
  const result = await CarService.getCars(request.query);
  return reply.send(result);
};

const createUser = async (
  request: FastifyRequest<{ Body: CreateCarInput }>,
  reply: FastifyReply
) => {
  const result = await CarService.createCar(request.body);

  return reply.send(result);
};

const deleteCarById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.deleteCarById(id);
  return reply.send(result);
};

const updateCarById = async (
  request: FastifyRequest<{ Params: IdParams; Body: UpdateCarInput }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.updateCarById(id, request.body);
  return reply.send(result);
};

const updateCarModel3d = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const file = await request.file();

  if (!file) {
    return reply.status(400).send({ error: "No file uploaded" });
  }

  const result = await CarService.updateCarModel3d(id, file);
  return reply.send(result);
};

const updateCarImage = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const file = await request.file();

  if (!file) {
    return reply.status(400).send({ error: "No file uploaded" });
  }

  const result = await CarService.updateCarImage(id, file);
  return reply.send(result);
};

const deleteCarModel3d = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.deleteCarModel3d(id);
  return reply.send(result);
};

const carController = {
  getAllCars: tryCatchWrapper(getAllCars),
  getCars: tryCatchWrapper(getCars),
  getCarById: tryCatchWrapper(getCarById),

  createUser: tryCatchWrapper(createUser),

  updateCarById: tryCatchWrapper(updateCarById),
  updateCarModel3d: tryCatchWrapper(updateCarModel3d),
  updateCarImage: tryCatchWrapper(updateCarImage),

  deleteCarById: tryCatchWrapper(deleteCarById),
  deleteCarModel3d: tryCatchWrapper(deleteCarModel3d),
};

export default carController;
