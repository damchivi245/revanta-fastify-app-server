import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CarService } from "../services/car.service";
import { IdParams } from "../types/types";
import { CreateCarInput, UpdateCarInput } from "../models/car.schema";
export interface CarQuery {
  name?: string;
  brand?: string;
  model?: string;
  year?: string;
  price?: number;
}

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

const carController = {
  getAllCars: tryCatchWrapper(getAllCars),
  getCars: tryCatchWrapper(getCars),
  getCarById: tryCatchWrapper(getCarById),
  createUser: tryCatchWrapper(createUser),
  updateCarById: tryCatchWrapper(updateCarById),
  deleteCarById: tryCatchWrapper(deleteCarById),
};

export default carController;
