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
  request: FastifyRequest,
  reply: FastifyReply
) => {
  const { id } = request.user as { id: string };
  const result = await PaymentService.getUserPayments(id);
  return reply.code(201).send(result);
};

const getPaymentById = async (
  request: FastifyRequest<{ Params: { paymentId: string } }>,
  reply: FastifyReply
) => {
  const { paymentId } = request.params;
  const result = await PaymentService.getPaymentById(paymentId);
  return reply.code(201).send(result);
};

const cancelPayment = async (
  request: FastifyRequest<{ Params: { paymentId: string } }>,
  reply: FastifyReply
) => {
  const { paymentId } = request.params;
  const result = await PaymentService.cancelPayment(paymentId);
  return reply.code(201).send(result);
};

const refundPayment = async (
  request: FastifyRequest<{ Params: { paymentId: string } }>,
  reply: FastifyReply
) => {
  const { paymentId } = request.params;
  const result = await PaymentService.refundPayment(paymentId);
  return reply.code(201).send(result);
};

const paymentController = {
  createPayment: tryCatchWrapper(tryCatchError(createPayment)),
  getUserPayments: tryCatchWrapper(tryCatchError(getUserPayments)),
  getAllPayments: tryCatchWrapper(tryCatchError(getAllPayments)),
  cancelPayment: tryCatchWrapper(tryCatchError(cancelPayment)),
  refundPayment: tryCatchWrapper(tryCatchError(refundPayment)),
  getPaymentById: tryCatchWrapper(tryCatchError(getPaymentById)),
};

export default paymentController;
