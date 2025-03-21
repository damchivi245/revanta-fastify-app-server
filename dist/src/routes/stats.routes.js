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
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = statsRoutes;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
function statsRoutes(fastify) {
    return __awaiter(this, void 0, void 0, function* () {
        fastify.get("/api/stats", (request, reply) => __awaiter(this, void 0, void 0, function* () {
            const [topCustomers, topRentedCar, paymentMethodStats, monthlyRevenue] = yield Promise.all([
                // Lấy top khách hàng theo tổng tiền đã thanh toán
                prisma.$queryRaw `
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
                prisma.$queryRaw `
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
        }));
    });
}
