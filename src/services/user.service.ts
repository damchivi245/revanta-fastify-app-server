import { PrismaClient } from "@prisma/client";
import { UpdateUserInput, updateUserSchema } from "../models/user.schema";
import { createResponse } from "../utils/response";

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
    return createResponse(false, "Data is empty", null);
  }
  return createResponse(true, "Fetched all users successfully", users);
};

/**
 * 📌 Lấy thông tin người dùng theo điều kiện
 */
const getUser = async (request: UpdateUserInput) => {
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
    throw new Error("User not found");
  }

  return createResponse(
    true,
    `Fetched user "${user.email}" successfully`,
    user
  );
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
    throw new Error("User not found");
  }
  return createResponse(true, `User "${user?.email}" has been found`, user);
};

/**
 * 📌 Cập nhật thông tin người dùng theo ID
 */
const updateUserById = async (userId: string, updateData: UpdateUserInput) => {
  const parseResult = updateUserSchema.safeParse(updateData);
  if (!parseResult.success) {
    return createResponse(
      false,
      "Invalid input data",
      parseResult.error.format()
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: parseResult.data,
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

  if (!updatedUser) {
    throw new Error("User not found");
  }

  return createResponse(
    true,
    `User ${updatedUser.email} has been updated successfully.`,
    updatedUser
  );
};

export const UserService = {
  getAllUsers,
  getUser,
  getUserById,
  updateUserById,
};
