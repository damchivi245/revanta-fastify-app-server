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
const tryCatchWrapper_1 = require("../utils/tryCatchWrapper");
const car_service_1 = require("../services/car.service");
// import { MultipartFile } from "@fastify/multipart";
const getCarById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield car_service_1.CarService.getCarById(id);
    return reply.code(201).send(result);
});
const getCars = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    // Nếu không truyền tham số nào, lấy toàn bộ xe
    const result = yield car_service_1.CarService.getCars(request.query);
    return reply.code(200).send(result);
});
const createCar = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const carData = request.body;
    const result = yield car_service_1.CarService.createCar(carData);
    return reply.code(201).send(result);
});
const deleteCarById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield car_service_1.CarService.deleteCarById(id);
    return reply.code(201).send(result);
});
const updateCarById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield car_service_1.CarService.updateCarById(id, request.body);
    return reply.code(201).send(result);
});
const updateCarModel3d = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const file = yield request.file();
    if (!file) {
        return reply.code(201).status(400).send({ error: "No file uploaded" });
    }
    const result = yield car_service_1.CarService.updateCarModel3d(id, file);
    return reply.code(201).send(result);
});
const updateCarImage = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const file = yield request.file();
    if (!file) {
        return reply.code(201).status(400).send({ error: "No file uploaded" });
    }
    const result = yield car_service_1.CarService.updateCarImage(id, file);
    return reply.code(201).send(result);
});
const deleteCarModel3d = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield car_service_1.CarService.deleteCarModel3d(id);
    return reply.code(201).send(result);
});
const deleteCarImage = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield car_service_1.CarService.deleteCarImage(id);
    return reply.code(201).send(result);
});
const carController = {
    getCars: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getCars)),
    getCarById: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getCarById)),
    createCar: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(createCar)),
    updateCarById: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateCarById)),
    updateCarModel3d: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateCarModel3d)),
    updateCarImage: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateCarImage)),
    deleteCarById: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(deleteCarById)),
    deleteCarImage: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(deleteCarImage)),
    deleteCarModel3d: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(deleteCarModel3d)),
};
exports.default = carController;
