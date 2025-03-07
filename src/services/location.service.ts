import { PrismaClient } from "@prisma/client";
import { createResponse } from "../utils/response";
import {
  CreateLocationInput,
  createLocationsSchema,
  UpdateLocationInput,
  updateLocationsSchema,
} from "../models/car.schema";

const prisma = new PrismaClient();

// 📌 Fetch All Locations
const getAllLocations = async () => {
  const locations = await prisma.locations.findMany();
  if (locations.length === 0) {
    return createResponse(false, "Data is empty", null);
  }
  return createResponse(true, "Locations fetched successfully", locations);
};

// 📌 Create Location
const createLocation = async (createData: CreateLocationInput) => {
  const validatedParseResult = createLocationsSchema.safeParse(createData);
  if (!validatedParseResult.success) {
    return createResponse(
      false,
      "Invalid input data",
      validatedParseResult.error.format()
    );
  }

  const existingLocation = await prisma.locations.findFirst({
    where: { name: validatedParseResult.data.name },
  });

  if (existingLocation) {
    return createResponse(
      false,
      `Location "${validatedParseResult.data.name}" already exists`
    );
  }

  const newLocation = await prisma.locations.create({
    data: { name: validatedParseResult.data.name },
  });

  return createResponse(
    true,
    `Location "${validatedParseResult.data.name}" has been created successfully`,
    newLocation
  );
};

// 📌 Delete Location By ID
const deleteLocationById = async (locationId: string) => {
  const existingLocation = await prisma.locations.findUnique({
    where: { id: locationId },
  });

  if (!existingLocation) {
    return createResponse(false, `Location with ID "${locationId}" not found`);
  }

  await prisma.locations.delete({
    where: { id: locationId },
  });

  return createResponse(
    true,
    `Location "${existingLocation.name}" deleted successfully`
  );
};

// 📌 Update Location By ID
const updateLocationById = async (
  locationId: string,
  updateData: UpdateLocationInput
) => {
  const validatedParseResult = updateLocationsSchema.safeParse(updateData);
  if (!validatedParseResult.success) {
    return createResponse(
      false,
      "Invalid input data",
      validatedParseResult.error.format()
    );
  }

  const existingLocation = await prisma.locations.findUnique({
    where: { id: locationId },
  });

  if (!existingLocation) {
    return createResponse(false, `Location with ID "${locationId}" not found`);
  }

  const duplicateLocation = await prisma.locations.findFirst({
    where: { name: validatedParseResult.data.name },
  });

  if (duplicateLocation) {
    return createResponse(
      false,
      `Location "${validatedParseResult.data.name}" already exists`
    );
  }

  const updatedLocation = await prisma.locations.update({
    where: { id: locationId },
    data: { name: validatedParseResult.data.name },
  });

  return createResponse(
    true,
    `Location updated to "${validatedParseResult.data.name}" successfully`,
    updatedLocation
  );
};

export const LocationService = {
  getAllLocations,
  createLocation,
  deleteLocationById,
  updateLocationById,
};
