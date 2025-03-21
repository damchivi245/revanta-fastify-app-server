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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationService = void 0;
const client_1 = require("@prisma/client");
const response_1 = require("../utils/response");
const car_schema_1 = require("../models/car.schema");
const prisma = new client_1.PrismaClient();
// 📌 Fetch All Locations
const getAllLocations = () => __awaiter(void 0, void 0, void 0, function* () {
    const locations = yield prisma.locations.findMany();
    if (locations.length === 0) {
        return (0, response_1.createResponse)(false, "Data is empty", null);
    }
    return (0, response_1.createResponse)(true, "Locations fetched successfully", locations);
});
// 📌 Create Location
const createLocation = (createData) => __awaiter(void 0, void 0, void 0, function* () {
    const validatedParseResult = car_schema_1.createLocationsSchema.safeParse(createData);
    if (!validatedParseResult.success) {
        return (0, response_1.createResponse)(false, "Invalid input data", validatedParseResult.error.format());
    }
    const existingLocation = yield prisma.locations.findFirst({
        where: { name: validatedParseResult.data.name },
    });
    if (existingLocation) {
        throw new Error(`Location "${validatedParseResult.data.name}" already exists`);
    }
    const newLocation = yield prisma.locations.create({
        data: { name: validatedParseResult.data.name },
    });
    return (0, response_1.createResponse)(true, `Location "${validatedParseResult.data.name}" has been created successfully`, newLocation);
});
// 📌 Delete Location By ID
const deleteLocationById = (locationId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingLocation = yield prisma.locations.findUnique({
        where: { id: locationId },
    });
    if (!existingLocation) {
        throw new Error(`Location with ID "${locationId}" not found`);
    }
    yield prisma.locations.delete({
        where: { id: locationId },
    });
    return (0, response_1.createResponse)(true, `Location "${existingLocation.name}" deleted successfully`);
});
// 📌 Update Location By ID
const updateLocationById = (locationId, updateData) => __awaiter(void 0, void 0, void 0, function* () {
    const validatedParseResult = car_schema_1.updateLocationsSchema.safeParse(updateData);
    if (!validatedParseResult.success) {
        return (0, response_1.createResponse)(false, "Invalid input data", validatedParseResult.error.format());
    }
    const existingLocation = yield prisma.locations.findUnique({
        where: { id: locationId },
    });
    if (!existingLocation) {
        throw new Error(`Location with ID "${locationId}" not found`);
    }
    const duplicateLocation = yield prisma.locations.findFirst({
        where: { name: validatedParseResult.data.name },
    });
    if (duplicateLocation) {
        throw new Error(`Location "${validatedParseResult.data.name}" already exists`);
    }
    const updatedLocation = yield prisma.locations.update({
        where: { id: locationId },
        data: { name: validatedParseResult.data.name },
    });
    return (0, response_1.createResponse)(true, `Location updated to "${validatedParseResult.data.name}" successfully`, updatedLocation);
});
exports.LocationService = {
    getAllLocations,
    createLocation,
    deleteLocationById,
    updateLocationById,
};
