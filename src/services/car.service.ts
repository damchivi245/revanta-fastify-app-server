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
import cloudinary from "../config/cloudinary";

const prisma = new PrismaClient();
const uploadModelDir = path.join(__dirname, "..", "uploads", "models");
export const uploadImageDir = path.join(__dirname, "..", "uploads", "images");

const MAX_MODEL_SIZE = 500 * 1024 * 1024;

//📌 Get all car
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

// 📌 Get car by filter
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
    throw new Error("Cars not found");
  }

  return createResponse(true, "Fetched cars successfully", cars);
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

// 📌 Update car image
// const updateCarImage = async (carId: string, file: MultipartFile) => {
//   await fs.mkdir(uploadImageDir, { recursive: true });

//   const car = await prisma.car.findUnique({ where: { id: carId } });
//   if (!car) return { success: false, message: "Car not found" };

//   const fileExt = mime.extension(file.mimetype) || "jpg";
//   if (!["jpg", "jpeg"].includes(fileExt)) {
//     return {
//       success: false,
//       message: "Invalid file type. Only JPG/JPEG allowed",
//     };
//   }

//   const fileBuffer = await file.toBuffer();
//   const fileName = `${carId}.${fileExt}`;
//   const filePath = path.join(uploadImageDir, fileName);
//   if (car.image) {
//     const oldFilePath = path.join(uploadImageDir, path.basename(car.image));
//     await fs.unlink(oldFilePath);
//   }

//   await fs.writeFile(filePath, fileBuffer);

//   const updatedCar = await prisma.car.update({
//     where: { id: carId },
//     data: { image: `/uploads/images/${fileName}` },
//   });

//   return {
//     success: true,
//     message: "Image updated successfully",
//     data: updatedCar,
//   };
// };

// 📌 Update car model 3D
// const updateCarModel3d = async (carId: string, file: MultipartFile) => {
//   await fs.mkdir(uploadModelDir, { recursive: true });

//   const car = await prisma.car.findUnique({ where: { id: carId } });
//   if (!car) return { success: false, message: "Car not found" };

//   const fileExt = mime.extension(file.mimetype) || "glb";
//   if (!["glb", "gltf"].includes(fileExt)) {
//     return {
//       success: false,
//       message: "Invalid file type. Only GLB/GLTF allowed",
//     };
//   }

//   const fileBuffer = await file.toBuffer();
//   if (fileBuffer.length > MAX_MODEL_SIZE) {
//     return createResponse(false, "File size exceeds the 500MB limit");
//   }

//   const fileName = `${carId}.${fileExt}`;
//   const filePath = path.join(uploadModelDir, fileName);

//   if (car.model3d) {
//     const oldFilePath = path.join(uploadModelDir, path.basename(car.model3d));

//     await fs.unlink(oldFilePath);
//   }

//   await fs.writeFile(filePath, fileBuffer);

//   const updatedCar = await prisma.car.update({
//     where: { id: carId },
//     data: { model3d: `/uploads/models/${fileName}` },
//   });

//   return {
//     success: true,
//     message: "3D model updated successfully",
//     data: updatedCar,
//   };
// };

const updateCarModel3d = async (carId: string, file: MultipartFile) => {
  if (!file) {
    throw new Error("No file uploaded!");
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "car_models",
        resource_type: "raw", // Định dạng file 3D
        format: "glb", // Giữ đúng định dạng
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
  getAllCars,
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
