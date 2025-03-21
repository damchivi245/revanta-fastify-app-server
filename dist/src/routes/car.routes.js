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
exports.default = carRoutes;
const authMiddleware_1 = require("../middlewares/authMiddleware");
const car_controller_1 = __importDefault(require("../controllers/car.controller"));
function carRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((car) => __awaiter(this, void 0, void 0, function* () {
            // 📌 GET Method (Không yêu cầu xác thực)
            car.get("/:id", car_controller_1.default.getCarById);
            car.get("/", car_controller_1.default.getCars);
            // 📌 POST Method (Chỉ Admin mới có thể thêm xe)
            car.post("/", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.createCar);
            //📌 PATCH Method (Chỉ Admin mới có thể cập nhật)
            car.patch("/:id", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.updateCarById);
            car.patch("/:id/upload-model", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.updateCarModel3d);
            car.patch("/:id/upload-image", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.updateCarImage);
            //📌 DELETE Method (Chỉ Admin mới có thể xóa)
            car.delete("/:id", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.deleteCarById);
            car.delete("/:id/delete-image", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.deleteCarImage);
            car.delete("/:id/delete-model", { preHandler: [authMiddleware_1.verifyToken, (0, authMiddleware_1.checkRole)(["ADMIN"])] }, car_controller_1.default.deleteCarModel3d);
        }), { prefix: "/api/cars" });
    });
}
