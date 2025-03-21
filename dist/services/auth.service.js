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
exports.me = exports.refreshTokenService = exports.verifyOTPService = exports.logoutService = exports.loginUserService = exports.registerUserService = void 0;
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const emailService_1 = require("../utils/emailService");
const hash_1 = require("../utils/hash");
const user_schema_1 = require("../models/user.schema");
const response_1 = require("../utils/response");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const prisma = new client_1.PrismaClient();
/**
 * 📌 Đăng ký user
 */
const registerUserService = (userData) => __awaiter(void 0, void 0, void 0, function* () {
    const validatedData = user_schema_1.createUserSchema.parse(userData);
    const existingUser = yield prisma.user.findUnique({
        where: { email: userData.email },
    });
    if (existingUser) {
        throw new Error("Email already exists. Please use another email.");
    }
    const hashedPassword = yield (0, hash_1.hashPassword)(validatedData.password);
    const user = yield prisma.user.create({
        data: Object.assign(Object.assign({}, validatedData), { password: hashedPassword, role: "USER" }),
    });
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    yield prisma.user.update({
        where: { email: validatedData.email },
        data: { otp: (0, hash_1.hashOTP)(otp), otpExpires },
    });
    yield (0, emailService_1.sendOTP)(validatedData.email, otp);
    return (0, response_1.createResponse)(true, "Registration completed successfully. OTP has been sent to your email.", user);
});
exports.registerUserService = registerUserService;
/**
 * 📌 Đăng nhập
 */
const loginUserService = (userData, reply) => __awaiter(void 0, void 0, void 0, function* () {
    if (!process.env.REFRESH_JWT_SECRET || !process.env.JWT_SECRET) {
        throw new Error("Missing JWT secret keys in environment variables");
    }
    // Tìm user trong database
    const user = yield prisma.user.findUnique({
        where: { email: userData.email },
    });
    // Kiểm tra user có tồn tại & mật khẩu có đúng không
    if (!user || !(yield (0, hash_1.verifyPassword)(userData.password, user.password))) {
        return reply.status(401).send({
            success: false,
            message: "Invalid Email or password",
        });
    }
    // Tạo Access Token
    const accessToken = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    // Tạo Refresh Token
    const refreshToken = jsonwebtoken_1.default.sign({ id: user.id }, process.env.REFRESH_JWT_SECRET, { expiresIn: "7d" });
    // Lưu Refresh Token vào HTTP-only Cookie (bảo mật hơn)
    reply.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // Chỉ bật Secure khi ở production
        sameSite: "strict",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    });
    return (0, response_1.createResponse)(true, "Login successfully", {
        accessToken,
        refreshToken,
    });
});
exports.loginUserService = loginUserService;
// 📌 Đăng xuất
const logoutService = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    reply.clearCookie("refreshToken", { path: "/" }); // Xóa cookie refresh token
    return reply.send({ message: "Logged out" });
});
exports.logoutService = logoutService;
/**
 * 📌 Xác thực OTP
 */
const verifyOTPService = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma.user.findUnique({ where: { email } });
    if (!user || user.otp !== (0, hash_1.hashOTP)(otp)) {
        return { success: false, message: "OTP is not valid" };
    }
    const accessToken = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    yield prisma.user.update({ where: { email }, data: { otp: null } });
    return (0, response_1.createResponse)(true, "Authentication successfully", accessToken);
});
exports.verifyOTPService = verifyOTPService;
/**
 * 📌 Cấp lại refreshToken mới
 */
const refreshTokenService = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // ✅ Lấy refreshToken từ HTTP-only Cookie
        const refreshToken = request.cookies.refreshToken;
        if (!refreshToken) {
            throw new Error("No refresh token provided");
        }
        // ✅ Kiểm tra Refresh Token hợp lệ
        const decoded = jsonwebtoken_1.default.verify(refreshToken, process.env.REFRESH_JWT_SECRET);
        console.log("Check decoded", decoded);
        const user = yield prisma.user.findUnique({
            where: { id: decoded.id },
        });
        if (!user) {
            throw new Error("User not found");
        }
        // ✅ Tạo Access Token mới
        const newAccessToken = jsonwebtoken_1.default.sign({ id: decoded.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        reply.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", // Chỉ bật Secure khi ở production
            sameSite: "strict",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
        });
        return {
            success: true,
            message: "Token refreshed successfully",
            statusCode: 200,
            accessToken: newAccessToken,
        };
    }
    catch (error) {
        reply.clearCookie("refreshToken", { path: "/" });
        return reply.status(401).send({
            success: false,
            message: "Invalid or expired refresh token. Please login again.",
        });
    }
});
exports.refreshTokenService = refreshTokenService;
const me = (request) => __awaiter(void 0, void 0, void 0, function* () {
    const userType = request.user;
    const userId = userType.id;
    const user = yield prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            image: true,
            address: true,
            phone: true,
            bookings: true,
            role: true,
        },
    });
    if (!user) {
        throw new Error("User not found");
    }
    return (0, response_1.createResponse)(true, "Fetch User Successfully", user);
});
exports.me = me;
