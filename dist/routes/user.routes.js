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
exports.default = userRoutes;
const user_controller_1 = __importDefault(require("../controllers/user.controller"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
function userRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((user) => __awaiter(this, void 0, void 0, function* () {
            // Áp dụng xác thực JWT cho tất cả các API (trừ GET)
            user.addHook("preHandler", authMiddleware_1.verifyToken);
            // 📌 GET Method
            user.get("/all", user_controller_1.default.getAllUsers);
            user.get("/user", user_controller_1.default.getUser);
            user.get("/:id", user_controller_1.default.getUserById);
            //📌 DELETE Method
            user.delete("/:id/delete-image", { preHandler: [(0, authMiddleware_1.checkRole)(["USER"])] }, user_controller_1.default.deleteUserImageById);
            // 📌 PUT Method
            // 📌 PATCH Method
            user.patch("/update/:id", { preHandler: [(0, authMiddleware_1.checkRole)(["USER"])] }, user_controller_1.default.updateUserById);
            user.patch("/upload-avatar/:id", { preHandler: [(0, authMiddleware_1.checkRole)(["USER", "ADMIN"])] }, user_controller_1.default.updateUserImage);
        }), { prefix: "/api/users" });
    });
}
