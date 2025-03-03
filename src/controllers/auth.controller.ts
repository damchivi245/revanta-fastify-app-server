import { FastifyReply, FastifyRequest } from "fastify";
import {
  registerUserService,
  loginUserService,
  verifyOTPService,
  refreshTokenService,
} from "../services/auth.service";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { FastifyTypedRequest } from "../types/types";

interface UserBody {
  email: string;
  password: string;
}

interface VerifyOTPBody {
  email: string;
  otp: string;
}

interface RefreshTokenBody {
  refreshToken: string;
}

const registerUser = async (
  request: FastifyRequest<{ Body: UserBody }>,
  reply: FastifyReply
) => {
  const { email, password } = request.body;
  const result = await registerUserService({ email, password, role: "USER" });

  return reply.send(result);
};

const loginUser = async (
  request: FastifyRequest<{ Body: UserBody }>,
  reply: FastifyReply
) => {
  const { email, password } = request.body;
  const result = await loginUserService({ email, password });
  return reply.send(result);
};

const verifyOTP = async (
  request: FastifyRequest<{ Body: VerifyOTPBody }>,
  reply: FastifyReply
) => {
  const { email, otp } = request.body;
  const result = await verifyOTPService(email, otp);
  return reply.send(result);
};

const refreshToken = async (
  request: FastifyRequest<{ Body: RefreshTokenBody }>,
  reply: FastifyReply
) => {
  const { refreshToken } = request.body;
  const result = await refreshTokenService(refreshToken);
  return reply.send(result);
};

const authController = {
  registerUser: tryCatchWrapper(registerUser),
  loginUser: tryCatchWrapper(loginUser),
  verifyOTP: tryCatchWrapper(verifyOTP),
  refreshToken: tryCatchWrapper(refreshToken),
};

export default authController;
