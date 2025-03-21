"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCarSchema = exports.createCarSchema = exports.carStatusEnum = exports.updateLocationsSchema = exports.createLocationsSchema = void 0;
const zod_1 = require("zod");
// Schema cho Amenities
// Schema cho Locations
exports.createLocationsSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Location name is required"),
});
exports.updateLocationsSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Location name is required").optional(),
});
// Enum cho trạng thái xe
exports.carStatusEnum = zod_1.z.enum(["AVAILABLE", "RENTED", "MAINTENANCE"]);
// Schema tạo xe (Create)
exports.createCarSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    brand: zod_1.z.string().min(1, "Brand is required"),
    model: zod_1.z.string().min(1, "Model is required"),
    year: zod_1.z.string().regex(/^\d{4}$/, "Year must be a 4-digit number"),
    price: zod_1.z.number().positive("Price must be greater than 0"),
    seats: zod_1.z.number().int().positive("Seats must be a positive integer"),
    transmission: zod_1.z.string().min(1, "Transmission is required"),
    fuel: zod_1.z.string().min(1, "Fuel type is required"),
    consumption: zod_1.z.string().min(1, "Fuel consumption is required"),
    content: zod_1.z.string().max(255, "Content must be at most 255 characters"),
    image: zod_1.z.string().min(1, "Image URL or path is required"), // Không bắt buộc là URL
    status: exports.carStatusEnum.optional().default("AVAILABLE"),
    // Mảng màu sắc
    colors: zod_1.z.array(zod_1.z.string()).optional(),
    // Mảng địa điểm (UUID của Locations)
    locations: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string().uuid(),
    })),
});
// Schema cập nhật xe (Update)
exports.updateCarSchema = zod_1.z.object({
    brand: zod_1.z.string().min(1, "Brand is required").optional(),
    name: zod_1.z.string().min(1, "Name is required").optional(),
    model: zod_1.z.string().min(1, "Model is required").optional(),
    year: zod_1.z
        .string()
        .regex(/^\d{4}$/, "Year must be a 4-digit number")
        .optional(),
    price: zod_1.z.number().positive("Price must be greater than 0").optional(),
    seats: zod_1.z
        .number()
        .int()
        .positive("Seats must be a positive integer")
        .optional(),
    transmission: zod_1.z.string().min(1, "Transmission is required").optional(),
    fuel: zod_1.z.string().min(1, "Fuel type is required").optional(),
    consumption: zod_1.z.string().min(1, "Fuel consumption is required").optional(),
    content: zod_1.z
        .string()
        .max(255, "Content must be at most 255 characters")
        .optional(),
    image: zod_1.z.string().min(1, "Image URL or path is required").optional(),
    status: exports.carStatusEnum.optional(),
    // Mảng màu sắc
    colors: zod_1.z.array(zod_1.z.string()).optional(),
    // Mảng địa điểm
    locations: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid(),
    }))
        .optional(),
});
