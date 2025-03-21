import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function statsRoutes(fastify: FastifyInstance) {
  fastify.get("/api/stats", async (request, reply) => {
    const [topCustomers, topRentedCar, paymentMethodStats, monthlyRevenue] =
      await Promise.all([
        // Lấy top khách hàng theo tổng tiền đã thanh toán
        prisma.$queryRaw`
          SELECT 
            "User".email, 
            SUM("Payment".amount) as totalSpent
          FROM "Payment"
          JOIN "Booking" ON "Payment"."bookingId" = "Booking".id
          JOIN "User" ON "Booking"."userId" = "User".id
          WHERE "Payment".status = 'PENDING'
          GROUP BY "User".email
          ORDER BY totalSpent DESC
          LIMIT 5;
        `,

        // Xe được thuê nhiều nhất
        prisma.booking.groupBy({
          by: ["carId"],
          _count: { carId: true },
          orderBy: { _count: { carId: "desc" } },
          take: 1,
        }),

        // Thống kê phương thức thanh toán
        prisma.payment.groupBy({
          by: ["method"],
          _count: { id: true },
        }),

        // Doanh thu theo tháng
        prisma.$queryRaw`
          SELECT 
            DATE_TRUNC('month', "createdAt") AS month,
            SUM("amount") AS total_revenue
          FROM "Payment"
          WHERE "status" = 'COMPLETED'
          GROUP BY month
          ORDER BY month;
        `,
      ]);

    reply.send({
      stats: {
        topCustomers,
        topRentedCar,
        paymentMethodStats,
        monthlyRevenue,
      },
    });
  });
}
