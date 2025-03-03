import Fastify from "fastify";
import dotenv from "dotenv";

import authRoutes from "./src/routes/auth.routes"; // Adjust the path as necessary
import corsPlugin from "./src/plugins/cors"; // Adjust the path as necessary
import userRoutes from "./src/routes/user.routes"; // Adjust the path as necessary

dotenv.config();

const fastify = Fastify({
  logger: {
    transport: {
      target: "pino-pretty", // Format log dễ đọc hơn
      options: {
        colorize: true,
      },
    },
  },
});

fastify.get("/", async () => {
  return { message: "Hello Fastify!" };
});

// Register the CORS plugin
fastify.register(corsPlugin);

// routes
fastify.register(authRoutes); // Register the auth routes
fastify.register(userRoutes); // Register the auth routes

const PORT = Number(process.env.PORT);

fastify.listen({ port: PORT }, (err, address) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`Server đang chạy tại ${address}`);
});
