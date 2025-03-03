import cors from "@fastify/cors";

import { FastifyInstance } from "fastify";

export default async function corsPlugin(fastify: FastifyInstance) {
  await fastify.register(cors, { origin: true });
}
