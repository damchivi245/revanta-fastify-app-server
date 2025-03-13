import { Role } from "@prisma/client";
import { z } from "zod";

// Schema dùng chung cho password
const passwordSchema = z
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
const emailSchema = z
  .string({ required_error: "Email is required" })
  .email("Invalid email format");

// Schema dùng chung cho số điện thoại
const phoneSchema = z
  .string()
  .optional()
  .nullable()
  .refine(
    (val) =>
      val === null ||
      (typeof val === "string" && /^\+?[0-9]{10,15}$/.test(val)),
    "Invalid phone number format"
  );
// Schema tạo user
export const createUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: z.string().optional().nullable(),
  lastName: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  phone: phoneSchema.optional(),
  role: z
    .nativeEnum(Role, {
      errorMap: () => ({ message: "Role must be either 'USER' or 'ADMIN'" }),
    })
    .optional(),
});

// Schema đăng nhập
export const loginUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

// Schema cập nhật user
export const updateUserSchema = z.object({
  firstName: z.string().optional().or(z.literal("")),
  lastName: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  phone: phoneSchema.optional().or(z.literal("")),
  role: z
    .nativeEnum(Role, {
      errorMap: () => ({ message: "Role must be either 'USER' or 'ADMIN'" }),
    })
    .optional(),
});

// Infer type từ schema
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
