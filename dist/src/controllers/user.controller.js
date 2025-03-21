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
const user_service_1 = require("../services/user.service");
const getAllUsers = (_request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield user_service_1.UserService.getAllUsers();
    return reply.code(201).send(result);
});
const getUser = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { firstName, lastName, phone, email, address } = request.query;
    if (!firstName && !lastName && !phone && !email && !address) {
        return reply
            .status(400)
            .send({ success: false, message: "Missing search parameters" });
    }
    const result = yield user_service_1.UserService.getUser(request.query);
    return reply.code(201).send(result);
});
const getUserById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield user_service_1.UserService.getUserById(id);
    return reply.code(201).send(result);
});
const deleteUserImageById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield user_service_1.UserService.deleteUserImage(id);
    return reply.code(201).send(result);
});
const updateUserById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const result = yield user_service_1.UserService.updateUserById(id, request.body);
    return reply.code(201).send(result);
});
const updateUserImage = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.params;
    const file = yield request.file();
    if (!file) {
        return reply.code(201).status(400).send({ error: "No file uploaded" });
    }
    const result = yield user_service_1.UserService.updateUserImage(id, file);
    return reply.code(201).send(result);
});
const userController = {
    getAllUsers: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getAllUsers)),
    getUser: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getUser)),
    getUserById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getUserById)),
    deleteUserImageById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(deleteUserImageById)),
    updateUserById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateUserById)),
    updateUserImage: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(updateUserImage)),
};
exports.default = userController;
