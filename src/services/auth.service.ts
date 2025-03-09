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
import { FastifyReply, FastifyRequest } from "fastify";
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
    return createResponse(
      false,
      "Email already exists. Please use another email."
    );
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
  if (!process.env.REFRESH_SECRET_KEY || !process.env.SECRET_KEY) {
    throw new Error("Missing JWT secret keys in environment variables");
  }

  // Tìm user trong database
  const user = await prisma.user.findUnique({
    where: { email: userData.email },
  });

  // Kiểm tra user có tồn tại & mật khẩu có đúng không
  if (!user || !(await verifyPassword(userData.password, user.password))) {
    return createResponse(false, "Email or password is incorrect", null);
  }

  // Tạo Access Token
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.SECRET_KEY,
    { expiresIn: "1h" }
  );

  // Tạo Refresh Token
  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.REFRESH_SECRET_KEY,
    { expiresIn: "7d" }
  );

  // Cập nhật refreshToken trong DB nếu hệ thống cần lưu

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken },
  });
  // Lưu Refresh Token vào HTTP-only Cookie (bảo mật hơn)
  reply.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // Chỉ bật Secure khi ở production
    sameSite: "strict",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 ngày
  });

  return createResponse(true, "Login successfully", { accessToken });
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
 * 📌 Cấp lại refreshToken mới
 */

export const refreshTokenService = async (refreshToken: string) => {
  try {
    // Kiểm tra refreshToken hợp lệ
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_SECRET_KEY!
    ) as jwt.JwtPayload;

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user || user.refreshToken !== refreshToken) {
      return createResponse(false, "Refresh Token is not valid", null);
    }

    // ✅ Tạo accessToken mới
    const newAccessToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.SECRET_KEY!,
      { expiresIn: "1h" }
    );

    // 🔥 Tùy chọn: Cập nhật refreshToken mới
    const newRefreshToken = jwt.sign(
      { id: user.id },
      process.env.REFRESH_SECRET_KEY!,
      { expiresIn: "7d" }
    );

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    });

    return {
      success: true,
      message: "AccessToken reissued successfully",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken, // Trả về refreshToken mới nếu cập nhật
    };
  } catch (error) {
    return createResponse(false, "Invalid or expired refresh token", null);
  }
};

export const me = async (request: any) => {
  const userId = request.user.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      address: true,
      phone: true,
      bookings: true,
      role: true,
    },
  });
  if (!user) {
    return createResponse(false, "User not found", null);
  }

  return createResponse(true, "Fetch User Successfully", user);
};
