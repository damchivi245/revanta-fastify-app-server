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
const fastify_1 = __importDefault(require("fastify"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_1 = __importDefault(require("@fastify/cookie"));
const cors_1 = __importDefault(require("@fastify/cors")); // Import plugin cookie
const jwt_1 = __importDefault(require("@fastify/jwt"));
const auth_1 = __importDefault(require("@fastify/auth"));
const multipart_1 = __importDefault(require("@fastify/multipart"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const car_routes_1 = __importDefault(require("./routes/car.routes"));
const booking_routes_1 = __importDefault(require("./routes/booking.routes"));
const payment_routes_1 = __importDefault(require("./routes/payment.routes"));
const location_routes_1 = __importDefault(require("./routes/location.routes"));
const stats_routes_1 = __importDefault(require("./routes/stats.routes"));
dotenv_1.default.config();
const fastify = (0, fastify_1.default)({
    bodyLimit: 500 * 1024 * 1024,
    logger: {
        transport: {
            target: "pino-pretty",
            options: {
                colorize: true,
            },
        },
    },
});
fastify.register(cookie_1.default, {
    hook: "onRequest",
});
fastify.register(auth_1.default);
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables");
}
fastify.register(jwt_1.default, {
    secret: process.env.JWT_SECRET,
    sign: { expiresIn: "1h" }, // Thời gian hết hạn Access Token
});
fastify.register(cors_1.default, {
    origin: process.env.CLIENT_URL, // Cho phép client kết nối
    credentials: true, // Hỗ trợ gửi cookie & header xác thực
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Chỉ định phương thức được phép
    allowedHeaders: ["Content-Type", "Authorization"], // Header cho phép gửi
});
fastify.register(multipart_1.default, {
    limits: {
        fileSize: 500 * 1024 * 1024, // 500MB
    },
});
fastify.register(stats_routes_1.default);
fastify.get("/", () => __awaiter(void 0, void 0, void 0, function* () {
    return { message: "Hello Fastify!" };
}));
//🔹 Register routes
fastify.register(auth_routes_1.default); // Register the auth routes
fastify.register(user_routes_1.default); // Register the user routes
fastify.register(car_routes_1.default); // Register the car routes
fastify.register(booking_routes_1.default); // Register the booking routes
fastify.register(payment_routes_1.default); // Register the payment routes
fastify.register(location_routes_1.default); // Register the location routes
const PORT = Number(process.env.PORT);
fastify.listen({ port: PORT }, (err, address) => {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
    console.log(`Server đang chạy tại ${address}`);
});
