import { PrismaClient } from "@prisma/client";
import { CreateUserInput } from "../models/user.schema";
import { createResponse } from "../utils/response";
import { UserQuery } from "../controllers/user.controller";

const prisma = new PrismaClient();

/**
 * 📌 Lấy toàn bộ dữ liệu User
 */
const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      address: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  if (users.length === 0) {
    return createResponse(false, "User not found", null);
  }
  return createResponse(true, "Fetched all users successfully", users);
};

const getUser = async (request: UserQuery) => {
  const filters = Object.fromEntries(
    Object.entries(request).filter(
      ([_, value]) => value !== undefined && value !== ""
    )
  );
  const user = await prisma.user.findFirst({
    where: {
      ...filters,
      firstName: request.firstName
        ? { contains: request.firstName, mode: "insensitive" }
        : undefined,
      lastName: request.lastName
        ? { contains: request.lastName, mode: "insensitive" }
        : undefined,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });
  if (!user) {
    return createResponse(false, "User not found", null);
  }

  return createResponse(true, "Fetched user successfully", user);
};

/*
 * 📌 Lấy thông tin người dùng theo ID
 */
const getUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      address: true,
      phone: true,
      role: true,

      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return createResponse(false, "User not found", null);
  }

  return createResponse(true, "User found", user);
};

/**
 * 📌 Cập nhật thông tin người dùng theo ID
 */
const updateUserById = async (
  userId: string,
  updateData: Partial<CreateUserInput>
) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      address: true,
      phone: true,
      role: true,
      updatedAt: true,
    },
  });

  return createResponse(true, "User updated successfully", user);
};

export const UserService = {
  getAllUsers,
  getUser,
  getUserById,
  updateUserById,
};
