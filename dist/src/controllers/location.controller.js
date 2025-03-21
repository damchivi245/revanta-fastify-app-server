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
const tryCatchWrapper_1 = require("./../utils/tryCatchWrapper");
const tryCatchWrapper_2 = require("../utils/tryCatchWrapper");
const location_service_1 = require("../services/location.service");
const getAllLocations = (_request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield location_service_1.LocationService.getAllLocations();
    return reply.code(201).send(result);
});
const createLocation = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield location_service_1.LocationService.createLocation(request.body);
    return reply.code(201).send(result);
});
const deleteLocationById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield location_service_1.LocationService.deleteLocationById(id);
    return reply.code(201).send(result);
});
const updateLocationById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield location_service_1.LocationService.updateLocationById(id, request.body);
    return reply.code(201).send(result);
});
const locationController = {
    getAllLocations: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getAllLocations)),
    createLocation: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(createLocation)),
    deleteLocationById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(deleteLocationById)),
    updateLocationById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateLocationById)),
};
exports.default = locationController;
