import Fastify from "fastify";

import dotenv from "dotenv";
import fastifyCookie from "@fastify/cookie";
import cors from "@fastify/cors"; // Import plugin cookie
import jwt from "@fastify/jwt";
import auth from "@fastify/auth";
import fastifyMultipart from "@fastify/multipart";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import carRoutes from "./routes/car.routes";
import bookingRoutes from "./routes/booking.routes";
import paymentRoutes from "./routes/payment.routes";
import locationRoutes from "./routes/location.routes";
import statsRoutes from "./routes/stats.routes";

dotenv.config();

const fastify = Fastify({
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

fastify.register(fastifyCookie, {
  hook: "onRequest",
});
fastify.register(auth);
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in the environment variables");
}
fastify.register(jwt, {
  secret: process.env.JWT_SECRET,
  sign: { expiresIn: "1h" }, // Thời gian hết hạn Access Token
});
fastify.register(cors, {
  origin: process.env.CLIENT_URL, // Cho phép client kết nối
  credentials: true, // Hỗ trợ gửi cookie & header xác thực
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Chỉ định phương thức được phép
  allowedHeaders: ["Content-Type", "Authorization"], // Header cho phép gửi
});
fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
});
fastify.register(statsRoutes);

fastify.get("/", async () => {
  return { message: "Hello Fastify!" };
});

//🔹 Register routes
fastify.register(authRoutes); // Register the auth routes
fastify.register(userRoutes); // Register the user routes
fastify.register(carRoutes); // Register the car routes
fastify.register(bookingRoutes); // Register the booking routes
fastify.register(paymentRoutes); // Register the payment routes
fastify.register(locationRoutes); // Register the location routes

const PORT = Number(process.env.PORT);
const HOST = "0.0.0.0";
fastify.listen({ port: PORT, host: HOST }, (err, address) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`Server đang chạy tại ${address}`);
});
