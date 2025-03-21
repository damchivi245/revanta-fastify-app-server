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
import fastify, { FastifyReply, FastifyRequest } from "fastify";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

/**
 * 📌 Đăng ký user
 */
export const registerUserService = async (userData: CreateUserInput) => {
  const validatedData = createUserSchema.parse(userData);
  const existingUser = await prisma.user.findUnique({
    where: { email: userData.email },
  });

  if (existingUser) {
    throw new Error("Email already exists. Please use another email.");
  }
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

  await sendOTP(validatedData.email, otp);

  return createResponse(
    true,
    "Registration completed successfully. OTP has been sent to your email.",
    user
  );
};

/**
 * 📌 Đăng nhập
 */
export const loginUserService = async (
  userData: LoginUserInput,
  reply: FastifyReply
) => {
  if (!process.env.REFRESH_JWT_SECRET || !process.env.JWT_SECRET) {
    throw new Error("Missing JWT secret keys in environment variables");
  }

  // Tìm user trong database
  const user = await prisma.user.findUnique({
    where: { email: userData.email },
  });

  // Kiểm tra user có tồn tại & mật khẩu có đúng không
  if (!user || !(await verifyPassword(userData.password, user.password))) {
    return reply.status(401).send({
      success: false,
      message: "Invalid Email or password",
    });
  }

  // Tạo Access Token
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  // Tạo Refresh Token
  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.REFRESH_JWT_SECRET,
    { expiresIn: "7d" }
  );

  // Lưu Refresh Token vào HTTP-only Cookie (bảo mật hơn)
  reply.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Chỉ bật Secure khi ở production
    sameSite: "strict",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
  });

  return createResponse(true, "Login successfully", {
    accessToken,
    refreshToken,
  });
};

// 📌 Đăng xuất
export const logoutService = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  reply.clearCookie("refreshToken", { path: "/" }); // Xóa cookie refresh token
  return reply.send({ message: "Logged out" });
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
    process.env.JWT_SECRET!,
    { expiresIn: "1h" }
  );

  await prisma.user.update({ where: { email }, data: { otp: null } });

  return createResponse(true, "Authentication successfully", accessToken);
};

/**
 * 📌 Cấp lại refreshToken mới
 */

export const refreshTokenService = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    // ✅ Lấy refreshToken từ HTTP-only Cookie
    const refreshToken = request.cookies.refreshToken;
    if (!refreshToken) {
      throw new Error("No refresh token provided");
    }

    // ✅ Kiểm tra Refresh Token hợp lệ
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_JWT_SECRET!
    ) as jwt.JwtPayload;
    console.log("Check decoded", decoded);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });
    if (!user) {
      throw new Error("User not found");
    }
    // ✅ Tạo Access Token mới
    const newAccessToken = jwt.sign(
      { id: decoded.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    reply.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Chỉ bật Secure khi ở production
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    });

    return {
      success: true,
      message: "Token refreshed successfully",
      statusCode: 200,
      accessToken: newAccessToken,
    };
  } catch (error: any) {
    reply.clearCookie("refreshToken", { path: "/" });

    return reply.status(401).send({
      success: false,
      message: "Invalid or expired refresh token. Please login again.",
    });
  }
};

export const me = async (request: FastifyRequest) => {
  const userType = request.user as { id: string; role: string };
  const userId = userType.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      image: true,
      address: true,
      phone: true,
      bookings: true,
      role: true,
    },
  });
  if (!user) {
    throw new Error("User not found");
  }

  return createResponse(true, "Fetch User Successfully", user);
};
