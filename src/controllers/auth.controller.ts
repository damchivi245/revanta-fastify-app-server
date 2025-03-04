import { FastifyReply, FastifyRequest } from "fastify";
import {
  registerUserService,
  loginUserService,
  verifyOTPService,
  refreshTokenService,
} from "../services/auth.service";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { CreateUserInput, LoginUserInput } from "../models/user.schema";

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
  const result = await loginUserService(request.body);
  return reply.send(result);
};

const verifyOTP = async (
  request: FastifyRequest<{ Body: VerifyOTPBody }>,
  reply: FastifyReply
) => {
  const result = await verifyOTPService(request.body.email, request.body.otp);
  return reply.send(result);
};

const refreshToken = async (
  request: FastifyRequest<{ Body: RefreshTokenBody }>,
  reply: FastifyReply
) => {
  const result = await refreshTokenService(request.body.refreshToken);
  return reply.send(result);
};

const authController = {
  registerUser: tryCatchWrapper(registerUser),
  loginUser: tryCatchWrapper(loginUser),
  verifyOTP: tryCatchWrapper(verifyOTP),
  refreshToken: tryCatchWrapper(refreshToken),
};

export default authController;
