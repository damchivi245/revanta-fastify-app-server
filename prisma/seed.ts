import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/utils/hash";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await hashPassword("123456");
  await prisma.user.createMany({
    data: [
      { email: "admin@gmail.com", password: hashedPassword, role: "ADMIN" },
    ],
  });

  console.log("Seeding done!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
