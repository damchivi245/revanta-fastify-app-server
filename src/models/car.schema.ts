import { z } from "zod";

// Schema cho Amenities
export const amenitiesSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, "Amenity name is required"),
});

// Schema cho Locations
export const createLocationsSchema = z.object({
  name: z.string().min(1, "Location name is required"),
});

export const updateLocationsSchema = z.object({
  name: z.string().min(1, "Location name is required").optional(),
});

// Schema cho bảng liên kết CarAmenities
export const carAmenitiesSchema = z.object({
  carId: z.string().uuid(),
  amenitiesId: z.string().uuid(),
});

// Enum cho trạng thái xe
export const carStatusEnum = z.enum(["AVAILABLE", "RENTED", "MAINTENANCE"]);

// Schema tạo xe (Create)
export const createCarSchema = z.object({
  name: z.string().min(1, "Name is required"),
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  year: z.string().regex(/^\d{4}$/, "Year must be a 4-digit number"),
  price: z.number().positive("Price must be greater than 0"),
  seats: z.number().int().positive("Seats must be a positive integer"),
  transmission: z.string().min(1, "Transmission is required"),
  fuel: z.string().min(1, "Fuel type is required"),
  consumption: z.string().min(1, "Fuel consumption is required"),
  content: z.string().max(255, "Content must be at most 255 characters"),
  image: z.string().min(1, "Image URL or path is required"), // Không bắt buộc là URL
  status: carStatusEnum.optional().default("AVAILABLE"),

  // Mảng màu sắc
  colors: z.array(z.string()).optional(),

  // Mảng tiện nghi (UUID của Amenities)
  amenities: z.array(z.string().uuid()).optional(),

  // Mảng địa điểm (UUID của Locations)
  locations: z.array(
    z.object({
      id: z.string().uuid(),
    })
  ),
});

// Schema cập nhật xe (Update)
export const updateCarSchema = z.object({
  brand: z.string().min(1, "Brand is required").optional(),
  name: z.string().min(1, "Name is required").optional(),
  model: z.string().min(1, "Model is required").optional(),
  year: z
    .string()
    .regex(/^\d{4}$/, "Year must be a 4-digit number")
    .optional(),
  price: z.number().positive("Price must be greater than 0").optional(),
  seats: z
    .number()
    .int()
    .positive("Seats must be a positive integer")
    .optional(),
  transmission: z.string().min(1, "Transmission is required").optional(),
  fuel: z.string().min(1, "Fuel type is required").optional(),
  consumption: z.string().min(1, "Fuel consumption is required").optional(),
  content: z
    .string()
    .max(255, "Content must be at most 255 characters")
    .optional(),
  image: z.string().min(1, "Image URL or path is required").optional(),
  status: carStatusEnum.optional(),

  // Mảng màu sắc
  colors: z.array(z.string()).optional(),

  // Mảng tiện nghi
  amenities: z.array(z.string().uuid()).optional(),

  // Mảng địa điểm
  locations: z
    .array(
      z.object({
        id: z.string().uuid(),
        name: z.string(),
      })
    )
    .optional(),
});

// Export type
export type CreateCarInput = z.infer<typeof createCarSchema>;
export type UpdateCarInput = z.infer<typeof updateCarSchema>;

export type CreateLocationInput = z.infer<typeof createLocationsSchema>;
export type UpdateLocationInput = z.infer<typeof updateLocationsSchema>;
