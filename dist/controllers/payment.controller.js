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
const payment_service_1 = require("../services/payment.service");
const createPayment = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield payment_service_1.PaymentService.createPayment(request.body);
    return reply.code(201).send(result);
});
const getAllPayments = (_request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield payment_service_1.PaymentService.getAllPayments();
    return reply.code(201).send(result);
});
const getUserPayments = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = request.user;
    const result = yield payment_service_1.PaymentService.getUserPayments(id);
    return reply.code(201).send(result);
});
const getPaymentById = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { paymentId } = request.params;
    const result = yield payment_service_1.PaymentService.getPaymentById(paymentId);
    return reply.code(201).send(result);
});
const cancelPayment = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { paymentId } = request.params;
    const result = yield payment_service_1.PaymentService.cancelPayment(paymentId);
    return reply.code(201).send(result);
});
const refundPayment = (request, reply) => __awaiter(void 0, void 0, void 0, function* () {
    const { paymentId } = request.params;
    const result = yield payment_service_1.PaymentService.refundPayment(paymentId);
    return reply.code(201).send(result);
});
const paymentController = {
    createPayment: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(createPayment)),
    getUserPayments: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getUserPayments)),
    getAllPayments: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getAllPayments)),
    cancelPayment: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(cancelPayment)),
    refundPayment: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(refundPayment)),
    getPaymentById: (0, tryCatchWrapper_2.tryCatchWrapper)((0, tryCatchWrapper_1.tryCatchError)(getPaymentById)),
};
exports.default = paymentController;
