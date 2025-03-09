import fp from "fastify-plugin";
import { PrismaClient } from "@prisma/client";

export default fp(async (fastify) => {
  const prisma = new PrismaClient();
  await prisma.$connect();

  // Gắn Prisma vào fastify
  fastify.decorate("prisma", prisma);

  // Đóng kết nối khi server shutdown
  fastify.addHook("onClose", async () => {
    await prisma.$disconnect();
  });
});
