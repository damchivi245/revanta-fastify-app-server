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
exports.default = bookingRoutes;
const booking_controller_1 = __importDefault(require("../controllers/booking.controller"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
function bookingRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((booking) => __awaiter(this, void 0, void 0, function* () {
            booking.addHook("preHandler", authMiddleware_1.verifyToken);
            // 📌 GET Method
            booking.get("/", booking_controller_1.default.fetchAllBookings);
            booking.get("/:id", booking_controller_1.default.fetchBookingById);
            booking.get("/user/:id", booking_controller_1.default.fetchUserBookings);
            // 📌 POST Method
            booking.post("/", { preHandler: [(0, authMiddleware_1.checkRole)(["USER"])] }, booking_controller_1.default.bookingCar);
            booking.post("/verify-otp", booking_controller_1.default.verifyBookingOTP);
            //📌 PATCH Method
            //📌 DELETE Method
            booking.delete("/cancel", { preHandler: [(0, authMiddleware_1.checkRole)(["USER"])] }, booking_controller_1.default.cancelBooking);
        }), { prefix: "/api/bookings" });
    });
}
