import { FastifyInstance } from "fastify";
import fastifyCookie from "@fastify/cookie";

export default async function (fastify: FastifyInstance) {
  fastify.register(fastifyCookie);

  fastify.ready((err) => {
    if (err) throw err;
    console.log("✅ Fastify Cookie Plugin is registered");
  });
}
