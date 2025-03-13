import { FastifyReply, FastifyRequest, RouteGenericInterface } from "fastify";

type Controller<T extends RouteGenericInterface> = (
  req: FastifyRequest<T>,
  reply: FastifyReply
) => Promise<any>;

export const tryCatchWrapper = <T extends RouteGenericInterface>(
  fn: (request: FastifyRequest<T>, reply: FastifyReply) => Promise<any>
) => {
  return async (request: FastifyRequest<T>, reply: FastifyReply) => {
    try {
      return await fn(request, reply);
    } catch (e: any) {
      reply
        .status(500)
        .send({ success: false, message: "Internal Server Error" });
    }
  };
};

export const tryCatchError = <T extends RouteGenericInterface>(
  fn: Controller<T>
): Controller<T> => {
  return async (req, reply) => {
    try {
      return await fn(req, reply);
    } catch (error: any) {
      req.log.error(error);
      reply.status(400).send({
        success: false,
        message: error.message,
      });
    }
  };
};
