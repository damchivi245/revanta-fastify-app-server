import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchError, tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CarService } from "../services/car.service";
import { IdParams } from "../types/types";
import { CreateCarInput, UpdateCarInput } from "../models/car.schema";
// import { MultipartFile } from "@fastify/multipart";

const getCarById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.getCarById(id);
  return reply.code(201).send(result);
};

const getCars = async (
  request: FastifyRequest<{
    Querystring: CreateCarInput & { page?: number; limit?: number };
  }>,
  reply: FastifyReply
) => {
  // Nếu không truyền tham số nào, lấy toàn bộ xe
  const result = await CarService.getCars(request.query);

  return reply.code(200).send(result);
};

const createCar = async (
  request: FastifyRequest<{ Body: CreateCarInput }>,
  reply: FastifyReply
) => {
  const carData = request.body;
  const result = await CarService.createCar(carData);

  return reply.code(201).send(result);
};

const deleteCarById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.deleteCarById(id);
  return reply.code(201).send(result);
};

const updateCarById = async (
  request: FastifyRequest<{ Params: IdParams; Body: UpdateCarInput }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.updateCarById(id, request.body);
  return reply.code(201).send(result);
};

const updateCarModel3d = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const file = await request.file();

  if (!file) {
    return reply.code(201).status(400).send({ error: "No file uploaded" });
  }

  const result = await CarService.updateCarModel3d(id, file);
  return reply.code(201).send(result);
};

const updateCarImage = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const file = await request.file();

  if (!file) {
    return reply.code(201).status(400).send({ error: "No file uploaded" });
  }

  const result = await CarService.updateCarImage(id, file);
  return reply.code(201).send(result);
};

const deleteCarModel3d = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.deleteCarModel3d(id);
  return reply.code(201).send(result);
};

const deleteCarImage = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.deleteCarImage(id);
  return reply.code(201).send(result);
};

const carController = {
  getCars: tryCatchWrapper(tryCatchError(getCars)),
  getCarById: tryCatchWrapper(tryCatchError(getCarById)),

  createCar: tryCatchWrapper(tryCatchError(createCar)),

  updateCarById: tryCatchWrapper(tryCatchError(updateCarById)),
  updateCarModel3d: tryCatchWrapper(tryCatchError(updateCarModel3d)),
  updateCarImage: tryCatchWrapper(tryCatchError(updateCarImage)),

  deleteCarById: tryCatchWrapper(tryCatchError(deleteCarById)),
  deleteCarImage: tryCatchWrapper(tryCatchError(deleteCarImage)),
  deleteCarModel3d: tryCatchWrapper(tryCatchError(deleteCarModel3d)),
};

export default carController;
