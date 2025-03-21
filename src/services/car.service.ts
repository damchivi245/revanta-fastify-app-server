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
import * as mime from "mime-types";

import { MultipartFile } from "@fastify/multipart";
import cloudinary from "../config/cloudinary";

const prisma = new PrismaClient();
const uploadModelDir = path.join(__dirname, "..", "uploads", "models");
export const uploadImageDir = path.join(__dirname, "..", "uploads", "images");

const MAX_MODEL_SIZE = 500 * 1024 * 1024;

const getCars = async (
  request: CreateCarInput & { page?: number; limit?: number }
) => {
  const { name, brand, model, year, price, colors, locations, page, limit } =
    request;

  // Chuyển page và limit thành số nguyên
  const pageNumber = parseInt((page ?? 1).toString());
  const pageSize = parseInt((limit ?? 6).toString());
  const skip = (pageNumber - 1) * pageSize;

  const filters: any = {};

  // Lọc theo name, brand, model
  if (name) filters.name = { contains: name, mode: "insensitive" };
  if (brand) filters.brand = { contains: brand, mode: "insensitive" };
  if (model) filters.model = { contains: model, mode: "insensitive" };
  if (year) filters.year = year;
  if (price) filters.price = price;

  // Lọc theo màu sắc
  if (colors) {
    filters.colors = {
      hasSome: Array.isArray(colors) ? colors : [colors],
      mode: "insensitive",
    };
  }

  // Lọc theo location
  if (locations) {
    filters.locations = {
      some: {
        location: {
          name: {
            in: Array.isArray(locations) ? locations : [locations],
            mode: "insensitive",
          },
        },
      },
    };
  }

  // Truy vấn dữ liệu với Prisma
  const [cars, total] = await prisma.$transaction([
    prisma.car.findMany({
      where: filters,
      include: {
        locations: {
          include: {
            location: { select: { name: true } },
          },
        },
      },
      skip,
      take: pageSize,
    }),
    prisma.car.count({ where: filters }),
  ]);

  return {
    success: true,
    message: "Fetched cars successfully",
    data: cars,
    pagination: {
      total,
      page: pageNumber,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

// 📌 Get car ID
const getCarById = async (carId: string) => {
  // Kiểm tra car có tồn tại không
  const existingCar = await prisma.car.findUnique({
    where: { id: carId },
  });

  if (!existingCar) {
    throw new Error("Car not found");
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

// 📌 Create new car
const createCar = async (carData: CreateCarInput) => {
  const validatedData = createCarSchema.parse(carData);

  // Kiểm tra xem xe có tồn tại chưa
  const existingCar = await prisma.car.findFirst({
    where: {
      name: validatedData.name,
    },
  });

  if (existingCar) {
    throw new Error(`${existingCar.name} already exists.`);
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
      colors: ["default"],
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

// 📌 Delete car by Id
const deleteCarById = async (carId: string) => {
  const existingCar = await prisma.car.delete({
    where: { id: carId },
  });
  if (!existingCar) {
    throw new Error("Car not found");
  }
  return createResponse(
    true,
    ` ${existingCar.name} has been deleted successfully.`
  );
};

// 📌 Update car by Id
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
    throw new Error(`Car "${duplicateCar.name}" already exists`);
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

const updateCarModel3d = async (carId: string, file: MultipartFile) => {
  if (!file) {
    throw new Error("No file uploaded!");
  }
  const cloudinaryConfig = await cloudinary.api.usage();
  console.log("Cloudinary Upload Limit: ", cloudinaryConfig);
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "car_models",
        resource_type: "raw",
        format: "glb",
      },
      async (error, uploadResult) => {
        if (error) {
          return reject(new Error("Upload failed: " + error.message));
        }

        // Cập nhật đường dẫn model 3D trong database
        const updatedCar = await prisma.car.update({
          where: { id: carId },
          data: { model3d: uploadResult?.secure_url },
        });

        if (!updatedCar) {
          return reject(new Error("Car not found"));
        }

        resolve(
          createResponse(true, "Upload successfully", uploadResult?.secure_url)
        );
      }
    );

    // Đọc file buffer và gửi vào stream
    file.file.pipe(uploadStream);
  });
};

// 📌 Update car image
const updateCarImage = async (carId: string, file: MultipartFile) => {
  if (!file) {
    throw new Error("No file uploaded!");
  }

  const fileBuffer = await file.toBuffer();

  const uploadResult = await cloudinary.uploader.upload(
    `data:image/jpeg;base64,${fileBuffer.toString("base64")}`,
    {
      folder: "cars",
      resource_type: "image",
    }
  );
  if (!uploadResult || typeof uploadResult !== "object") {
    throw new Error("Upload failed!");
  }

  const updatedCar = await prisma.car.update({
    where: { id: carId },
    data: { image: (uploadResult as any).secure_url },
  });

  if (!updatedCar) {
    throw new Error("Car not found");
  }

  return createResponse(
    true,
    "Upload successfully",
    (uploadResult as any).secure_url
  );
};

// 📌 Delete car model 3D
const deleteCarModel3d = async (carId: string) => {
  // Lấy thông tin model 3D từ database
  const car = await prisma.car.findUnique({
    where: { id: carId },
    select: { model3d: true },
  });

  if (!car || !car.model3d) {
    throw new Error("Car model not found!");
  }

  // Lấy public_id từ URL Cloudinary
  const publicId = car.model3d.split("/").pop();
  console.log("Check publicId", publicId);
  if (!publicId) {
    throw new Error("Invalid Cloudinary URL!");
  }

  // Gửi yêu cầu xóa lên Cloudinary
  const result = await cloudinary.uploader.destroy(`car_models/${publicId}`, {
    resource_type: "raw",
  });
  console.log("Check result", result);
  if (result.result !== "ok") {
    throw new Error("Failed to delete model from Cloudinary.");
  }

  // Cập nhật database: Xóa đường dẫn model 3D
  await prisma.car.update({
    where: { id: carId },
    data: { model3d: null },
  });

  return createResponse(true, "Model deleted successfully");
};

// 📌 Delete car image
const deleteCarImage = async (carId: string) => {
  const car = await prisma.car.findUnique({
    where: { id: carId },
    select: { image: true },
  });

  if (!car || !car.image) {
    throw new Error("Car not found or no image to delete.");
  }

  const publicId = car.image.split("/").slice(-2).join("/").split(".")[0];

  const result = await cloudinary.uploader.destroy(publicId);

  if (result.result !== "ok") {
    throw new Error("Failed to delete image from Cloudinary.");
  }

  const updateCar = await prisma.car.update({
    where: { id: carId },
    data: { image: null },
  });

  if (!updateCar) {
    throw new Error("Failed to update database.");
  }

  return { success: true, message: "Image deleted successfully." };
};

export const CarService = {
  getCarById,
  getCars,

  createCar,

  deleteCarById,

  updateCarById,
  updateCarModel3d,
  updateCarImage,

  deleteCarImage,
  deleteCarModel3d,
};
