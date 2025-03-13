import { PrismaClient } from "@prisma/client";
import { UpdateUserInput, updateUserSchema } from "../models/user.schema";
import { createResponse } from "../utils/response";

import { MultipartFile } from "@fastify/multipart";
import cloudinary from "../config/cloudinary";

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
      image: true,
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
      address: true,
      image: true,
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
      image: true,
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

const deleteUserImage = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });

  if (!user || !user.image) {
    throw new Error("User not found or no image to delete.");
  }

  const publicId = user.image.split("/").slice(-2).join("/").split(".")[0];

  const result = await cloudinary.uploader.destroy(publicId);

  if (result.result !== "ok") {
    throw new Error("Failed to delete image from Cloudinary.");
  }

  const updateUser = await prisma.user.update({
    where: { id: userId },
    data: { image: null },
  });

  if (!updateUser) {
    throw new Error("Failed to update database.");
  }

  return createResponse(true, "Image deleted successfully.", updateUser);
};

/**
 * 📌 Cập nhật thông tin người dùng theo ID
 */
const updateUserById = async (userId: string, updateData: UpdateUserInput) => {
  const parseResult = updateUserSchema.safeParse(updateData);
  if (!parseResult.success) {
    throw new Error("Invalid input data");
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
      image: true,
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

// 📌 Update User Image
const updateUserImage = async (userId: string, file: MultipartFile) => {
  if (!file) {
    throw new Error("No file uploaded!");
  }

  // Lấy thông tin người dùng hiện tại
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { image: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Nếu có ảnh cũ, xóa nó trên Cloudinary
  if (user.image) {
    const publicId = user.image.split("/").pop()?.split(".")[0]; // Lấy public_id từ URL ảnh
    if (publicId) {
      await cloudinary.uploader.destroy(`avatars/${publicId}`);
    }
  }

  // Chuyển file thành Buffer và upload lên Cloudinary
  const fileBuffer = await file.toBuffer();
  const uploadResult = await cloudinary.uploader.upload(
    `data:image/jpeg;base64,${fileBuffer.toString("base64")}`,
    {
      folder: "avatars",
      resource_type: "image",
    }
  );

  if (!uploadResult || typeof uploadResult !== "object") {
    throw new Error("Upload failed!");
  }

  // Cập nhật URL ảnh mới trong database
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { image: uploadResult.secure_url },
  });

  return createResponse(true, "Upload successfully", uploadResult.secure_url);
};

export const UserService = {
  getAllUsers,
  getUser,
  getUserById,

  deleteUserImage,

  updateUserById,
  updateUserImage,
};
