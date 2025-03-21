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
exports.UserService = void 0;
const client_1 = require("@prisma/client");
const user_schema_1 = require("../models/user.schema");
const response_1 = require("../utils/response");
const cloudinary_1 = __importDefault(require("../config/cloudinary"));
const prisma = new client_1.PrismaClient();
/**
 * 📌 Lấy toàn bộ dữ liệu User
 */
const getAllUsers = () => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield prisma.user.findMany({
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
        return (0, response_1.createResponse)(false, "Data is empty", null);
    }
    return (0, response_1.createResponse)(true, "Fetched all users successfully", users);
});
/**
 * 📌 Lấy thông tin người dùng theo điều kiện
 */
const getUser = (request) => __awaiter(void 0, void 0, void 0, function* () {
    const filters = Object.fromEntries(Object.entries(request).filter(([_, value]) => value !== undefined && value !== ""));
    const user = yield prisma.user.findFirst({
        where: Object.assign(Object.assign({}, filters), { firstName: request.firstName
                ? { contains: request.firstName, mode: "insensitive" }
                : undefined, lastName: request.lastName
                ? { contains: request.lastName, mode: "insensitive" }
                : undefined }),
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
    return (0, response_1.createResponse)(true, `Fetched user "${user.email}" successfully`, user);
});
/*
 * 📌 Lấy thông tin người dùng theo ID
 */
const getUserById = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma.user.findUnique({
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
    return (0, response_1.createResponse)(true, `User "${user === null || user === void 0 ? void 0 : user.email}" has been found`, user);
});
const deleteUserImage = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma.user.findUnique({
        where: { id: userId },
        select: { image: true },
    });
    if (!user || !user.image) {
        throw new Error("User not found or no image to delete.");
    }
    const publicId = user.image.split("/").slice(-2).join("/").split(".")[0];
    const result = yield cloudinary_1.default.uploader.destroy(publicId);
    if (result.result !== "ok") {
        throw new Error("Failed to delete image from Cloudinary.");
    }
    const updateUser = yield prisma.user.update({
        where: { id: userId },
        data: { image: null },
    });
    if (!updateUser) {
        throw new Error("Failed to update database.");
    }
    return (0, response_1.createResponse)(true, "Image deleted successfully.", updateUser);
});
/**
 * 📌 Cập nhật thông tin người dùng theo ID
 */
const updateUserById = (userId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    const parseResult = user_schema_1.updateUserSchema.safeParse(updateData);
    if (!parseResult.success) {
        throw new Error("Invalid input data");
    }
    const updatedUser = yield prisma.user.update({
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
    return (0, response_1.createResponse)(true, `User ${updatedUser.email} has been updated successfully.`, updatedUser);
});
// 📌 Update User Image
const updateUserImage = (userId, file) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (!file) {
        throw new Error("No file uploaded!");
    }
    // Lấy thông tin người dùng hiện tại
    const user = yield prisma.user.findUnique({
        where: { id: userId },
        select: { image: true },
    });
    if (!user) {
        throw new Error("User not found");
    }
    // Nếu có ảnh cũ, xóa nó trên Cloudinary
    if (user.image) {
        const publicId = (_a = user.image.split("/").pop()) === null || _a === void 0 ? void 0 : _a.split(".")[0]; // Lấy public_id từ URL ảnh
        if (publicId) {
            yield cloudinary_1.default.uploader.destroy(`avatars/${publicId}`);
        }
    }
    // Chuyển file thành Buffer và upload lên Cloudinary
    const fileBuffer = yield file.toBuffer();
    const uploadResult = yield cloudinary_1.default.uploader.upload(`data:image/jpeg;base64,${fileBuffer.toString("base64")}`, {
        folder: "avatars",
        resource_type: "image",
    });
    if (!uploadResult || typeof uploadResult !== "object") {
        throw new Error("Upload failed!");
    }
    // Cập nhật URL ảnh mới trong database
    const updatedUser = yield prisma.user.update({
        where: { id: userId },
        data: { image: uploadResult.secure_url },
    });
    return (0, response_1.createResponse)(true, "Upload successfully", uploadResult.secure_url);
});
exports.UserService = {
    getAllUsers,
    getUser,
    getUserById,
    deleteUserImage,
    updateUserById,
    updateUserImage,
};
