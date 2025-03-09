import { FastifyReply, FastifyRequest } from "fastify";
import {
  registerUserService,
  loginUserService,
  verifyOTPService,
  refreshTokenService,
  me,
} from "../services/auth.service";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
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

  return reply.send(result);
};

const loginUser = async (
  request: FastifyRequest<{ Body: LoginUserInput }>,
  reply: FastifyReply
) => {
  console.log("request", request.body);

  const result = await loginUserService(request.body, reply);

  return reply.send(result);
};

const verifyOTP = async (
  request: FastifyRequest<{ Body: VerifyOTPBody }>,
  reply: FastifyReply
) => {
  const result = await verifyOTPService(request.body.email, request.body.otp);
  return reply.send(result);
};

const refreshToken = async (request: FastifyRequest, reply: FastifyReply) => {
  const refreshToken = request.cookies.refreshToken; // Lấy từ cookie
  if (!refreshToken) {
    return reply
      .status(400)
      .send({ success: false, message: "Missing refresh token" });
  }

  const result = await refreshTokenService(refreshToken);
  return reply.send(result);
};
const getUserByToken = async (request: FastifyRequest, reply: FastifyReply) => {
  const result = await me(request);
  return reply.send(result);
};

const authController = {
  registerUser: tryCatchWrapper(registerUser),
  loginUser: tryCatchWrapper(loginUser),
  verifyOTP: tryCatchWrapper(verifyOTP),
  refreshToken: tryCatchWrapper(refreshToken),
  getUserByToken: tryCatchWrapper(getUserByToken),
};

export default authController;
