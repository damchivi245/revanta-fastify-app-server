import { FastifyReply, FastifyRequest } from "fastify";
import {
  registerUserService,
  loginUserService,
  verifyOTPService,
  refreshTokenService,
  me,
} from "../services/auth.service";
import { tryCatchError, tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CreateUserInput, LoginUserInput } from "../models/user.schema";
import { IdParams } from "../types/types";

interface VerifyOTPBody {
  email: string;
  otp: string;
}

interface RefreshTokenBody {
  refreshToken: string;
}

const registerUser = async (
  request: FastifyRequest<{ Body: CreateUserInput }>,
  reply: FastifyReply
) => {
  const result = await registerUserService(request.body);

  return reply.code(201).send(result);
};

const loginUser = async (
  request: FastifyRequest<{ Body: LoginUserInput }>,
  reply: FastifyReply
) => {
  const result = await loginUserService(request.body, reply);
  return reply.code(201).send(result);
};

const verifyOTP = async (
  request: FastifyRequest<{ Body: VerifyOTPBody }>,
  reply: FastifyReply
) => {
  const result = await verifyOTPService(request.body.email, request.body.otp);
  return reply.code(201).send(result);
};

const refreshToken = async (request: FastifyRequest, reply: FastifyReply) => {
  const refreshToken = request.cookies.refreshToken; // Lấy từ cookie
  if (!refreshToken) {
    return reply
      .status(400)
      .send({ success: false, message: "Missing refresh token" });
  }

  const result = await refreshTokenService(refreshToken);
  return reply.code(201).send(result);
};
const getUserByToken = async (request: FastifyRequest, reply: FastifyReply) => {
  const result = await me(request);
  return reply.code(201).send(result);
};

const authController = {
  registerUser: tryCatchWrapper(tryCatchError(registerUser)),
  loginUser: tryCatchWrapper(tryCatchError(loginUser)),
  verifyOTP: tryCatchWrapper(tryCatchError(verifyOTP)),
  refreshToken: tryCatchWrapper(tryCatchError(refreshToken)),
  getUserByToken: tryCatchWrapper(tryCatchError(getUserByToken)),
};

export default authController;
