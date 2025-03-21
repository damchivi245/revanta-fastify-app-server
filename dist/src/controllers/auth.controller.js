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
const auth_service_1 = require("../services/auth.service");
const tryCatchWrapper_1 = require("../utils/tryCatchWrapper");
const registerUser = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.registerUserService)(request.body);
    return reply.code(201).send(result);
});
const loginUser = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.loginUserService)(request.body, reply);
    return reply.code(201).send(result);
});
const logoutUser = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.logoutService)(request, reply);
    return reply.code(201).send(result);
});
const verifyOTP = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.verifyOTPService)(request.body.email, request.body.otp);
    return reply.code(201).send(result);
});
const refreshToken = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.refreshTokenService)(request, reply);
    return reply.code(201).send(result);
});
const getUserByToken = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, auth_service_1.me)(request);
    return reply.code(201).send(result);
});
const authController = {
    registerUser: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(registerUser)),
    loginUser: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(loginUser)),
    logoutUser: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(logoutUser)),
    verifyOTP: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(verifyOTP)),
    refreshToken: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(refreshToken)),
    getUserByToken: (0, tryCatchWrapper_1.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getUserByToken)),
};
exports.default = authController;
