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
exports.default = corsPlugin;
const cors_1 = __importDefault(require("@fastify/cors"));
function corsPlugin(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        yield fastify.register(cors_1.default, {
            origin: process.env.CLIENT_URL || "*", // Cho phép client kết nối
            credentials: true, // Hỗ trợ gửi cookie & header xác thực
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Chỉ định phương thức được phép
            allowedHeaders: ["Content-Type", "Authorization"], // Header cho phép gửi
        });
        console.log("✅ CORS Plugin Loaded!");
        console.log("🌐 Allowed CORS Origin:", process.env.CLIENT_URL || "*");
    });
}
