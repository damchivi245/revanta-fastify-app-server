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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = paymentRoutes;
const payment_controller_1 = __importDefault(require("../controllers/payment.controller"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
function paymentRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((payment) => __awaiter(this, void 0, void 0, function* () {
            payment.addHook("preHandler", authMiddleware_1.verifyToken);
            // 📌 GET Method
            payment.get("/", payment_controller_1.default.getAllPayments);
            payment.get("/user-payments", payment_controller_1.default.getUserPayments);
            payment.get("/:paymentId", payment_controller_1.default.getPaymentById);
            // 📌 POST Method
            payment.post("/", payment_controller_1.default.createPayment);
            payment.post("/refund/:paymentId", payment_controller_1.default.refundPayment);
            payment.post("/cancel/:paymentId", payment_controller_1.default.cancelPayment);
            //📌 PATCH Method
            //📌 DELETE Method
        }), { prefix: "/api/payment" });
    });
}
