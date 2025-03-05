import { PrismaClient } from "@prisma/client";
import { createResponse } from "../utils/response";
import {
  CreateCarInput,
  createCarSchema,
  UpdateCarInput,
  updateCarSchema,
} from "../models/car.schema";

const prisma = new PrismaClient();

//📌 Lấy toàn bộ dữ liệu car
const getAllCars = async () => {
  const cars = await prisma.car.findMany();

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
  const fecthCar = await prisma.car.findUnique({
    where: { id: carId },
  });

  return createResponse(true, "Car has been found", fecthCar);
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

  const existingCar = await prisma.car.findFirst({
    where: {
      name: validatedData.name,
    },
  });

  if (existingCar) {
    return createResponse(false, `${existingCar.name} already exists.`, null);
  }
  const car = await prisma.car.create({
    data: {
      ...validatedData,
      locations: {
        create: validatedData.locations.map((loc) => ({
          location: { connect: { id: loc.id } },
        })),
      },
    },
  });
  return createResponse(
    true,
    ` ${car.name} has been created successfully.`,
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
      "Invalid input data",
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

export const CarService = {
  getAllCars,
  getCarById,
  getCars,
  createCar,
  deleteCarById,
  updateCarById,
};
