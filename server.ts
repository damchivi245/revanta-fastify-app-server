import Fastify from "fastify";
import fastifyCookie from "fastify-cookie";

import dotenv from "dotenv";
import corsPlugin from "./src/plugins/cors";
import fastifyMultipart from "@fastify/multipart";

import authRoutes from "./src/routes/auth.routes";
import userRoutes from "./src/routes/user.routes";
import carRoutes from "./src/routes/car.routes";
import bookingRoutes from "./src/routes/booking.routes";
import paymentRoutes from "./src/routes/payment.routes";
import locationRoutes from "./src/routes/location.routes";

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

fastify.get("/", async () => {
  return { message: "Hello Fastify!" };
});

// Register plugin
fastify.register(corsPlugin);
fastify.register(fastifyCookie);
fastify.register(fastifyMultipart, {
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB
  },
});

// routes
fastify.register(authRoutes); // Register the auth routes
fastify.register(userRoutes); // Register the user routes
fastify.register(carRoutes); // Register the car routes
fastify.register(bookingRoutes); // Register the booking routes
fastify.register(paymentRoutes); // Register the payment routes
fastify.register(locationRoutes); // Register the location routes

const PORT = Number(process.env.PORT);

fastify.listen({ port: PORT }, (err, address) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`Server đang chạy tại ${address}`);
});
