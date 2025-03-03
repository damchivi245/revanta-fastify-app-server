import { FastifyReply, FastifyRequest, RouteGenericInterface } from "fastify";

type Controller<T extends RouteGenericInterface> = (
  req: FastifyRequest<T>,
  reply: FastifyReply
) => Promise<any>;

export const tryCatchWrapper = <T extends RouteGenericInterface>(
  fn: Controller<T>
): Controller<T> => {
  return async (req, reply) => {
    try {
      return await fn(req, reply);
    } catch (error) {
      req.log.error(error);
      reply
        .status(500)
        .send({ success: false, message: "Internal Server Error", error });
    }
  };
};
