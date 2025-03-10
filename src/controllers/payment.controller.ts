import { tryCatchError } from "./../utils/tryCatchWrapper";
import { FastifyReply, FastifyRequest } from "fastify";
import { tryCatchWrapper } from "../utils/tryCatchWrapper";
import { PaymentService } from "../services/payment.service";
import { CreatePaymentInput } from "../models/payment.schema";

const createPayment = async (
  request: FastifyRequest<{ Body: CreatePaymentInput }>,
  reply: FastifyReply
) => {
  const result = await PaymentService.createPayment(request.body);
  return reply.code(201).send(result);
};

const getAllPayments = async (
  _request: FastifyRequest,
  reply: FastifyReply
) => {
  const result = await PaymentService.getAllPayments();
  return reply.code(201).send(result);
};

const getUserPayments = async (
  request: FastifyRequest<{ Params: { userId: string } }>,
  reply: FastifyReply
) => {
  const { userId } = request.params;
  const result = await PaymentService.getUserPayments(userId);
  return reply.code(201).send(result);
};

const paymentController = {
  createPayment: tryCatchWrapper(tryCatchError(createPayment)),
  getUserPayments: tryCatchWrapper(tryCatchError(getUserPayments)),
  getAllPayments: tryCatchWrapper(tryCatchError(getAllPayments)),
};

export default paymentController;
