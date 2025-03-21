"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserSchema = exports.loginUserSchema = exports.createUserSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
// Schema dùng chung cho password
const passwordSchema = zod_1.z
    .string({
    required_error: "Password is required",
    invalid_type_error: "Invalid password format",
})
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[\W_]/, "Password must contain at least one special character");
// Schema dùng chung cho email
const emailSchema = zod_1.z
    .string({ required_error: "Email is required" })
    .email("Invalid email format");
// Schema dùng chung cho số điện thoại
const phoneSchema = zod_1.z
    .string()
    .optional()
    .nullable()
    .refine((val) => val === null ||
    (typeof val === "string" && /^\+?[0-9]{10,15}$/.test(val)), "Invalid phone number format");
// Schema tạo user
exports.createUserSchema = zod_1.z.object({
    email: emailSchema,
    password: passwordSchema,
    firstName: zod_1.z.string().optional().nullable(),
    lastName: zod_1.z.string().optional().nullable(),
    address: zod_1.z.string().optional().nullable(),
    phone: phoneSchema.optional(),
    role: zod_1.z
        .nativeEnum(client_1.Role, {
        errorMap: () => ({ message: "Role must be either 'USER' or 'ADMIN'" }),
    })
        .optional(),
});
// Schema đăng nhập
exports.loginUserSchema = zod_1.z.object({
    email: emailSchema,
    password: passwordSchema,
});
// Schema cập nhật user
exports.updateUserSchema = zod_1.z.object({
    firstName: zod_1.z.string().optional().or(zod_1.z.literal("")),
    lastName: zod_1.z.string().optional().or(zod_1.z.literal("")),
    address: zod_1.z.string().optional().or(zod_1.z.literal("")),
    phone: phoneSchema.optional().or(zod_1.z.literal("")),
    role: zod_1.z
        .nativeEnum(client_1.Role, {
        errorMap: () => ({ message: "Role must be either 'USER' or 'ADMIN'" }),
    })
        .optional(),
});
