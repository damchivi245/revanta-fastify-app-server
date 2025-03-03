import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { UserService } from "../services/user.service";

interface IdParams {
  id: string;
}

export interface UserQuery {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
}

const getAllUsers = async (_request: FastifyRequest, reply: FastifyReply) => {
  const result = await UserService.getAllUsers();
  return reply.send(result);
};

const getUser = async (
  request: FastifyRequest<{ Querystring: UserQuery }>,
  reply: FastifyReply
) => {
  const { firstName, lastName, phone, email } = request.query;

  if (!firstName && !lastName && !phone && !email) {
    return reply
      .status(400)
      .send({ success: false, message: "Missing search parameters" });
  }

  const result = await UserService.getUser(request.query);
  return reply.send(result);
};

const getUserById = async (
  request: FastifyRequest<{ Params: IdParams }>,
  reply: FastifyReply
) => {
  const { id } = request.params;

  if (!id || typeof id !== "string") {
    return reply
      .status(400)
      .send({ success: false, message: "Invalid ID format" });
  }

  const result = await UserService.getUserById(id);
  return reply.send(result);
};

const userController = {
  getAllUsers: tryCatchWrapper(getAllUsers),
  getUser: tryCatchWrapper(getUser),
  getUserById: tryCatchWrapper(getUserById),
};

export default userController;
