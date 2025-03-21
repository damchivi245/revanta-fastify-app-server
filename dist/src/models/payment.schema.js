"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentSchema = void 0;
const zod_1 = require("zod");
exports.paymentSchema = zod_1.z.object({
    bookingId: zod_1.z.string().uuid(),
    amount: zod_1.z.number().positive("Amount must be greater than 0"),
    method: zod_1.z.enum(["CASH", "CREDIT_CARD", "BANK_TRANSFER", "PAYPAL"]),
});
