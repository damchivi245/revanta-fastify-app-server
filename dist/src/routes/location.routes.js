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
exports.default = locationRoutes;
const location_controller_1 = __importDefault(require("../controllers/location.controller"));
const authMiddleware_1 = require("../middlewares/authMiddleware");
function locationRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.register((location) => __awaiter(this, void 0, void 0, function* () {
            // Áp dụng xác thực JWT cho tất cả các API (trừ GET)
            location.addHook("preHandler", authMiddleware_1.verifyToken);
            // 📌 GET Method
            location.get("/all", location_controller_1.default.getAllLocations);
            // 📌 POST Method
            location.post("/", { preHandler: [(0, authMiddleware_1.checkRole)(["ADMIN"])] }, location_controller_1.default.createLocation);
            //📌 PATCH Method
            location.patch("/:id", { preHandler: [(0, authMiddleware_1.checkRole)(["ADMIN"])] }, location_controller_1.default.updateLocationById);
            //📌 DELETE Method
            location.delete("/:id", { preHandler: [(0, authMiddleware_1.checkRole)(["ADMIN"])] }, location_controller_1.default.deleteLocationById);
        }), { prefix: "/api/locations" });
    });
}
