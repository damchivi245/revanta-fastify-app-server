import { PrismaClient } from "@prisma/client";
import { createResponse } from "../utils/response";
import {
  CreateCarInput,
  createCarSchema,
  UpdateCarInput,
  UpdateCarModel3DInput,
  updateCarSchema,
} from "../models/car.schema";
import fs from "fs/promises";
import path from "path";
import mime from "mime-types";

import { MultipartFile } from "@fastify/multipart";

const prisma = new PrismaClient();
const uploadModelDir = path.join(__dirname, "..", "uploads", "models");
const uploadImageDir = path.join(__dirname, "..", "uploads", "images");

const MAX_MODEL_SIZE = 500 * 1024 * 1024;

//📌 Lấy toàn bộ dữ liệu car
const getAllCars = async () => {
  const cars = await prisma.car.findMany({
    include: {
      locations: {
        include: {
          location: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (cars.length === 0) {
    return createResponse(false, "Data is empty", null);
  }
  return createResponse(true, "Fetched all Cars successfully", cars);
};

/**
 * 📌 Lấy dữ liệu car theo ID
 */
const getCarById = async (carId: string) => {
  // Kiểm tra car có tồn tại không
  const existingCar = await prisma.car.findUnique({
    where: { id: carId },
  });

  if (!existingCar) {
    return createResponse(false, "Car not found", null);
  }
  const fetchCar = await prisma.car.findUnique({
    where: { id: carId },
    include: {
      locations: {
        include: {
          location: {
            select: { name: true }, // Chỉ lấy tên địa điểm
          },
        },
      },
    },
  });

  return createResponse(true, "Car has been found", fetchCar);
};

/**
 * 📌 Lấy dữ liệu car theo điều kiện lọc
 */
const getCars = async (request: CreateCarInput) => {
  const filters = Object.fromEntries(
    Object.entries(request).filter(
      ([_, value]) => value !== undefined && value !== ""
    )
  );
  const cars = await prisma.car.findMany({
    where: {
      ...filters,
      name: request.name
        ? { contains: request.name, mode: "insensitive" }
        : undefined,
      brand: request.brand
        ? { contains: request.brand, mode: "insensitive" }
        : undefined,
      model: request.model
        ? { contains: request.model, mode: "insensitive" }
        : undefined,
    },
  });
  if (!cars) {
    return createResponse(false, "Cars not found", null);
  }

  return createResponse(true, "Fetched cars successfully", cars);
};

// 📌 Tạo mới car
const createCar = async (carData: CreateCarInput) => {
  const validatedData = createCarSchema.parse(carData);

  // Kiểm tra xem xe có tồn tại chưa
  const existingCar = await prisma.car.findFirst({
    where: {
      name: validatedData.name,
    },
  });

  if (existingCar) {
    return createResponse(false, `${existingCar.name} already exists.`, null);
  }

  // Kiểm tra nếu locations tồn tại, nếu không thì đặt giá trị mặc định là []
  const locationsData = validatedData.locations?.length
    ? validatedData.locations.map((loc) => ({
        location: { connect: { id: loc.id } },
      }))
    : [];

  // Tạo xe
  const car = await prisma.car.create({
    data: {
      ...validatedData,
      locations: {
        create: locationsData,
      },
    },
    include: {
      locations: {
        include: {
          location: true,
        },
      },
    },
  });

  return createResponse(
    true,
    `${car.name} has been created successfully.`,
    car
  );
};

/**
 * 📌 Xóa dữ liệu car theo ID
 */
const deleteCarById = async (carId: string) => {
  const existingCar = await prisma.car.delete({
    where: { id: carId },
  });
  if (!existingCar) {
    return createResponse(false, "Car not found", null);
  }
  return createResponse(
    true,
    ` ${existingCar.name} has been deleted successfully.`
  );
};

/**
 * 📌 Cập nhật dữ liệu car theo ID
 */
const updateCarById = async (carId: string, updateData: UpdateCarInput) => {
  const validatedParseResult = updateCarSchema.safeParse(updateData);
  if (!validatedParseResult.success) {
    return createResponse(
      false,
      "Invalid input data 1",
      validatedParseResult.error.format()
    );
  }

  const existingCar = await prisma.car.findUnique({
    where: { id: carId },
  });

  if (!existingCar) {
    return createResponse(false, "Car not found", null);
  }

  const duplicateCar = await prisma.car.findFirst({
    where: { name: validatedParseResult.data.name },
  });

  if (duplicateCar) {
    return createResponse(false, `Car "${duplicateCar.name}" already exists`);
  }

  const updatedCar = await prisma.car.update({
    where: { id: carId },
    data: validatedParseResult,
  });

  return createResponse(
    true,
    ` ${updatedCar.name} has been updated successfully.`,
    updatedCar
  );
};

// 📌 Cập nhật hình ảnh cho xe
const updateCarImage = async (carId: string, file: MultipartFile) => {
  await fs.mkdir(uploadImageDir, { recursive: true });

  const car = await prisma.car.findUnique({ where: { id: carId } });
  if (!car) return { success: false, message: "Car not found" };

  const fileExt = mime.extension(file.mimetype) || "jpg";
  if (!["jpg", "jpeg"].includes(fileExt)) {
    return {
      success: false,
      message: "Invalid file type. Only JPG/JPEG allowed",
    };
  }

  const fileBuffer = await file.toBuffer();
  const fileName = `${carId}.${fileExt}`;
  const filePath = path.join(uploadImageDir, fileName);
  if (car.image) {
    const oldFilePath = path.join(uploadImageDir, path.basename(car.image));
    await fs.unlink(oldFilePath);
  }

  await fs.writeFile(filePath, fileBuffer);

  const updatedCar = await prisma.car.update({
    where: { id: carId },
    data: { image: `/uploads/images/${fileName}` },
  });

  return {
    success: true,
    message: "Image updated successfully",
    data: updatedCar,
  };
};

// 📌 Thêm model 3D xe
const updateCarModel3d = async (carId: string, file: MultipartFile) => {
  await fs.mkdir(uploadModelDir, { recursive: true });

  const car = await prisma.car.findUnique({ where: { id: carId } });
  if (!car) return { success: false, message: "Car not found" };

  const fileExt = mime.extension(file.mimetype) || "glb";
  if (!["glb", "gltf"].includes(fileExt)) {
    return {
      success: false,
      message: "Invalid file type. Only GLB/GLTF allowed",
    };
  }

  const fileBuffer = await file.toBuffer();
  if (fileBuffer.length > MAX_MODEL_SIZE) {
    return createResponse(false, "File size exceeds the 500MB limit");
  }

  const fileName = `${carId}.${fileExt}`;
  const filePath = path.join(uploadModelDir, fileName);

  if (car.model3d) {
    const oldFilePath = path.join(uploadModelDir, path.basename(car.model3d));

    await fs.unlink(oldFilePath);
  }

  await fs.writeFile(filePath, fileBuffer);
  console.log("File saved successfully:", filePath);

  const updatedCar = await prisma.car.update({
    where: { id: carId },
    data: { model3d: `/uploads/models/${fileName}` },
  });

  return {
    success: true,
    message: "3D model updated successfully",
    data: updatedCar,
  };
};

const deleteCarModel3d = async (carId: string) => {
  const car = await prisma.car.findUnique({
    where: { id: carId },
  });

  if (!car || !car.model3d) {
    return createResponse(false, "Car not found or no model3D to delete");
  }

  const filePath = path.join(uploadModelDir, path.basename(car.model3d));

  await fs.unlink(filePath).catch((err: NodeJS.ErrnoException) => {
    console.error(`Failed to delete file: ${filePath}`, err);
  });

  await prisma.car.update({
    where: { id: carId },
    data: { model3d: null },
  });

  return createResponse(true, "3D model deleted successfully");
};

export const CarService = {
  getAllCars,
  getCarById,
  getCars,
  createCar,
  deleteCarById,
  updateCarById,
  updateCarModel3d,
  updateCarImage,
  deleteCarModel3d,
};
