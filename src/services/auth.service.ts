import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { sendOTP } from "../utils/emailService";
import { hashPassword, verifyPassword, hashOTP } from "../utils/hash";
import {
  CreateUserInput,
  createUserSchema,
  LoginUserInput,
} from "../models/user.schema";
import { createResponse } from "../utils/response";

const prisma = new PrismaClient();

/**
 * 📌 Đăng ký user
 */
export const registerUserService = async (userData: CreateUserInput) => {
  const validatedData = createUserSchema.parse(userData);
  const hashedPassword = await hashPassword(validatedData.password);

  const user = await prisma.user.create({
    data: {
      ...validatedData,
      password: hashedPassword,
      role: "USER",
    },
  });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.user.update({
    where: { email: validatedData.email },
    data: { otp: hashOTP(otp), otpExpires },
  });

  await sendOTP(validatedData.email, otp, otpExpires);

  return createResponse(true, "OTP has been sent to your email", user);
};

/**
 * 📌 Đăng nhập
 */
export const loginUserService = async (userData: LoginUserInput) => {
  const user = await prisma.user.findUnique({
    where: { email: userData.email },
  });
  if (!user || !(await verifyPassword(userData.password, user.password))) {
    return { success: false, message: "Email or password is incorrect" };
  }

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.REFRESH_SECRET_KEY!,
    { expiresIn: "7d" }
  );
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.SECRET_KEY!,
    { expiresIn: "1h" }
  );

  await prisma.user.update({
    where: { email: userData.email },
    data: { refreshToken },
  });
  return createResponse(true, "Login successfully", {
    accessToken,
    refreshToken,
  });
};

/**
 * 📌 Xác thực OTP
 */
export const verifyOTPService = async (email: string, otp: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.otp !== hashOTP(otp)) {
    return { success: false, message: "OTP is not valid" };
  }

  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.SECRET_KEY!,
    { expiresIn: "1h" }
  );

  await prisma.user.update({ where: { email }, data: { otp: null } });

  return createResponse(true, "Authentication successfully", accessToken);
};

/**
 * 📌 Xác thực refeshtoken
 */
export const refreshTokenService = async (refreshToken: string) => {
  const decoded: any = jwt.verify(
    refreshToken,
    process.env.REFRESH_SECRET_KEY!
  );
  const user = await prisma.user.findUnique({ where: { id: decoded.id } });

  if (!user || user.refreshToken !== refreshToken) {
    return { success: false, message: "Refresh Token is not valid" };
  }

  const newAccessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.SECRET_KEY!,
    { expiresIn: "1h" }
  );
  return createResponse(true, "AccessToken reissued successfully", {
    accessToken: newAccessToken,
  });
};
