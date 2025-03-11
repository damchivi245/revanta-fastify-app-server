import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchError, tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CarService } from "../services/car.service";
import { IdParams } from "../types/types";
import { CreateCarInput, UpdateCarInput } from "../models/car.schema";
import { MultipartFile } from "@fastify/multipart";

const getAllCars = async (_request: FastifyRequest, reply: FastifyReply) => {
  const result = await CarService.getAllCars();
  return reply.code(201).send(result);
};

const getCarById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  const result = await CarService.getCarById(id);
  return reply.code(201).send(result);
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
  return reply.code(201).send(result);
};

const createUser = async (
  request: FastifyRequest<{ Body: CreateCarInput }>,
  reply: FastifyReply
) => {
  const result = await CarService.createCar(request.body);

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
  getAllCars: tryCatchWrapper(tryCatchError(getAllCars)),
  getCars: tryCatchWrapper(tryCatchError(getCars)),
  getCarById: tryCatchWrapper(tryCatchError(getCarById)),

  createUser: tryCatchWrapper(tryCatchError(createUser)),

  updateCarById: tryCatchWrapper(tryCatchError(updateCarById)),
  updateCarModel3d: tryCatchWrapper(tryCatchError(updateCarModel3d)),
  updateCarImage: tryCatchWrapper(tryCatchError(updateCarImage)),

  deleteCarById: tryCatchWrapper(tryCatchError(deleteCarById)),
  deleteCarImage: tryCatchWrapper(tryCatchError(deleteCarImage)),
  deleteCarModel3d: tryCatchWrapper(tryCatchError(deleteCarModel3d)),
};

export default carController;
