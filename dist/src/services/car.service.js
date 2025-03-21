"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarService = exports.uploadImageDir = void 0;
const client_1 = require("@prisma/client");
const response_1 = require("../utils/response");
const car_schema_1 = require("../models/car.schema");
const path_1 = __importDefault(require("path"));
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const prisma = new client_1.PrismaClient();
const uploadModelDir = path_1.default.join(__dirname, "..", "uploads", "models");
exports.uploadImageDir = path_1.default.join(__dirname, "..", "uploads", "images");
const MAX_MODEL_SIZE = 500 * 1024 * 1024;
const getCars = (request) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, brand, model, year, price, colors, locations, page, limit } = request;
    // Chuyển page và limit thành số nguyên
    const pageNumber = parseInt((page !== null && page !== void 0 ? page : 1).toString());
    const pageSize = parseInt((limit !== null && limit !== void 0 ? limit : 6).toString());
    const skip = (pageNumber - 1) * pageSize;
    const filters = {};
    // Lọc theo name, brand, model
    if (name)
        filters.name = { contains: name, mode: "insensitive" };
    if (brand)
        filters.brand = { contains: brand, mode: "insensitive" };
    if (model)
        filters.model = { contains: model, mode: "insensitive" };
    if (year)
        filters.year = year;
    if (price)
        filters.price = price;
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
    const [cars, total] = yield prisma.$transaction([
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
});
// 📌 Get car ID
const getCarById = (carId) => __awaiter(void 0, void 0, void 0, function* () {
    // Kiểm tra car có tồn tại không
    const existingCar = yield prisma.car.findUnique({
        where: { id: carId },
    });
    if (!existingCar) {
        throw new Error("Car not found");
    }
    const fetchCar = yield prisma.car.findUnique({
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
    return (0, response_1.createResponse)(true, "Car has been found", fetchCar);
});
// 📌 Create new car
const createCar = (carData) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const validatedData = car_schema_1.createCarSchema.parse(carData);
    // Kiểm tra xem xe có tồn tại chưa
    const existingCar = yield prisma.car.findFirst({
        where: {
            name: validatedData.name,
        },
    });
    if (existingCar) {
        throw new Error(`${existingCar.name} already exists.`);
    }
    // Kiểm tra nếu locations tồn tại, nếu không thì đặt giá trị mặc định là []
    const locationsData = ((_a = validatedData.locations) === null || _a === void 0 ? void 0 : _a.length)
        ? validatedData.locations.map((loc) => ({
            location: { connect: { id: loc.id } },
        }))
        : [];
    // Tạo xe
    const car = yield prisma.car.create({
        data: Object.assign(Object.assign({}, validatedData), { colors: ["default"], locations: {
                create: locationsData,
            } }),
        include: {
            locations: {
                include: {
                    location: true,
                },
            },
        },
    });
    return (0, response_1.createResponse)(true, `${car.name} has been created successfully.`, car);
});
// 📌 Delete car by Id
const deleteCarById = (carId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingCar = yield prisma.car.delete({
        where: { id: carId },
    });
    if (!existingCar) {
        throw new Error("Car not found");
    }
    return (0, response_1.createResponse)(true, ` ${existingCar.name} has been deleted successfully.`);
});
// 📌 Update car by Id
const updateCarById = (carId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    const validatedParseResult = car_schema_1.updateCarSchema.safeParse(updateData);
    if (!validatedParseResult.success) {
        return (0, response_1.createResponse)(false, "Invalid input data", validatedParseResult.error.format());
    }
    const existingCar = yield prisma.car.findUnique({
        where: { id: carId },
    });
    if (!existingCar) {
        return (0, response_1.createResponse)(false, "Car not found", null);
    }
    const duplicateCar = yield prisma.car.findFirst({
        where: { name: validatedParseResult.data.name },
    });
    if (duplicateCar) {
        throw new Error(`Car "${duplicateCar.name}" already exists`);
    }
    const updatedCar = yield prisma.car.update({
        where: { id: carId },
        data: validatedParseResult,
    });
    return (0, response_1.createResponse)(true, ` ${updatedCar.name} has been updated successfully.`, updatedCar);
});
const updateCarModel3d = (carId, file) => __awaiter(void 0, void 0, void 0, function* () {
    if (!file) {
        throw new Error("No file uploaded!");
    }
    const cloudinaryConfig = yield cloudinary_1.default.api.usage();
    console.log("Cloudinary Upload Limit: ", cloudinaryConfig);
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary_1.default.uploader.upload_stream({
            folder: "car_models",
            resource_type: "raw",
            format: "glb",
        }, (error, uploadResult) => __awaiter(void 0, void 0, void 0, function* () {
            if (error) {
                return reject(new Error("Upload failed: " + error.message));
            }
            // Cập nhật đường dẫn model 3D trong database
            const updatedCar = yield prisma.car.update({
                where: { id: carId },
                data: { model3d: uploadResult === null || uploadResult === void 0 ? void 0 : uploadResult.secure_url },
            });
            if (!updatedCar) {
                return reject(new Error("Car not found"));
            }
            resolve((0, response_1.createResponse)(true, "Upload successfully", uploadResult === null || uploadResult === void 0 ? void 0 : uploadResult.secure_url));
        }));
        // Đọc file buffer và gửi vào stream
        file.file.pipe(uploadStream);
    });
});
// 📌 Update car image
const updateCarImage = (carId, file) => __awaiter(void 0, void 0, void 0, function* () {
    if (!file) {
        throw new Error("No file uploaded!");
    }
    const fileBuffer = yield file.toBuffer();
    const uploadResult = yield cloudinary_1.default.uploader.upload(`data:image/jpeg;base64,${fileBuffer.toString("base64")}`, {
        folder: "cars",
        resource_type: "image",
    });
    if (!uploadResult || typeof uploadResult !== "object") {
        throw new Error("Upload failed!");
    }
    const updatedCar = yield prisma.car.update({
        where: { id: carId },
        data: { image: uploadResult.secure_url },
    });
    if (!updatedCar) {
        throw new Error("Car not found");
    }
    return (0, response_1.createResponse)(true, "Upload successfully", uploadResult.secure_url);
});
// 📌 Delete car model 3D
const deleteCarModel3d = (carId) => __awaiter(void 0, void 0, void 0, function* () {
    // Lấy thông tin model 3D từ database
    const car = yield prisma.car.findUnique({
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
    const result = yield cloudinary_1.default.uploader.destroy(`car_models/${publicId}`, {
        resource_type: "raw",
    });
    console.log("Check result", result);
    if (result.result !== "ok") {
        throw new Error("Failed to delete model from Cloudinary.");
    }
    // Cập nhật database: Xóa đường dẫn model 3D
    yield prisma.car.update({
        where: { id: carId },
        data: { model3d: null },
    });
    return (0, response_1.createResponse)(true, "Model deleted successfully");
});
// 📌 Delete car image
const deleteCarImage = (carId) => __awaiter(void 0, void 0, void 0, function* () {
    const car = yield prisma.car.findUnique({
        where: { id: carId },
        select: { image: true },
    });
    if (!car || !car.image) {
        throw new Error("Car not found or no image to delete.");
    }
    const publicId = car.image.split("/").slice(-2).join("/").split(".")[0];
    const result = yield cloudinary_1.default.uploader.destroy(publicId);
    if (result.result !== "ok") {
        throw new Error("Failed to delete image from Cloudinary.");
    }
    const updateCar = yield prisma.car.update({
        where: { id: carId },
        data: { image: null },
    });
    if (!updateCar) {
        throw new Error("Failed to update database.");
    }
    return { success: true, message: "Image deleted successfully." };
});
exports.CarService = {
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
