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
exports.default = authRoutes;
const auth_controller_1 = __importDefault(require("../controllers/auth.controller"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
function authRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((auth) => __awaiter(this, void 0, void 0, function* () {
            // 📌 GET Method
            auth.get("/me", {
                preHandler: authMiddleware_1.verifyToken,
            }, auth_controller_1.default.getUserByToken);
            // 📌 POST Method
            auth.post("/register", auth_controller_1.default.registerUser);
            auth.post("/login", auth_controller_1.default.loginUser);
            auth.post("/logout", auth_controller_1.default.logoutUser);
            auth.post("/verify-otp", auth_controller_1.default.verifyOTP);
            auth.post("/refresh-token", auth_controller_1.default.refreshToken);
        }), { prefix: "/api" });
    });
}
