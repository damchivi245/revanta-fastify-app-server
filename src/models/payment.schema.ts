import { z } from "zod";

export const paymentSchema = z.object({
  bookingId: z.string().uuid(),
  amount: z.number().positive("Amount must be greater than 0"),
  status: z.enum(["PENDING", "COMPLETED", "FAILED", "REFUNDED"]),
  method: z.enum(["CASH", "CREDIT_CARD", "BANK_TRANSFER", "PAYPAL"]),
});

export type CreatePaymentInput = z.infer<typeof paymentSchema>;
