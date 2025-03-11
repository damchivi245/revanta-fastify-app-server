import { tryCatchError } from "./../utils/tryCatchWrapper";
import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { UserService } from "../services/user.service";
import { UpdateUserInput } from "../models/user.schema";
import { IdParams } from "../types/types";

export interface UserQuery {
  email?: string;
  phone?: string;
  address?: string;
  firstName?: string;
  lastName?: string;
}

const getAllUsers = async (_request: FastifyRequest, reply: FastifyReply) => {
  const result = await UserService.getAllUsers();
  return reply.code(201).send(result);
};

const getUser = async (
  request: FastifyRequest<{ Querystring: UserQuery }>,
  reply: FastifyReply
) => {
  const { firstName, lastName, phone, email, address } = request.query;

  if (!firstName && !lastName && !phone && !email && !address) {
    return reply
      .status(400)
      .send({ success: false, message: "Missing search parameters" });
  }

  const result = await UserService.getUser(request.query);
  return reply.code(201).send(result);
};

const getUserById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const result = await UserService.getUserById(id);
  return reply.code(201).send(result);
};

const deleteUserImageById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const result = await UserService.deleteUserImage(id);
  return reply.code(201).send(result);
};

const updateUserById = async (
  request: FastifyRequest<{ Params: IdParams; Body: UpdateUserInput }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const result = await UserService.updateUserById(id, request.body);
  return reply.code(201).send(result);
};
const updateUserImage = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;
  const file = await request.file();

  if (!file) {
    return reply.code(201).status(400).send({ error: "No file uploaded" });
  }

  const result = await UserService.updateUserImage(id, file);
  return reply.code(201).send(result);
};

const userController = {
  getAllUsers: tryCatchWrapper(tryCatchError(getAllUsers)),
  getUser: tryCatchWrapper(tryCatchError(getUser)),
  getUserById: tryCatchWrapper(tryCatchError(getUserById)),

  deleteUserImageById: tryCatchWrapper(tryCatchError(deleteUserImageById)),

  updateUserById: tryCatchWrapper(tryCatchError(updateUserById)),
  updateUserImage: tryCatchWrapper(tryCatchError(updateUserImage)),
};

export default userController;
