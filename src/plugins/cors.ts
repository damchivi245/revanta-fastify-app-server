import cors from "@fastify/cors";
import { FastifyInstance } from "fastify";

export default async function corsPlugin(fastify: FastifyInstance) {
  await fastify.register(cors, {
    origin: process.env.CLIENT_URL || "*", // Cho phép client kết nối
    credentials: true, // Hỗ trợ gửi cookie & header xác thực
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // Chỉ định phương thức được phép
    allowedHeaders: ["Content-Type", "Authorization"], // Header cho phép gửi
  });

  console.log("✅ CORS Plugin Loaded!");
  console.log("🌐 Allowed CORS Origin:", process.env.CLIENT_URL || "*");
}
