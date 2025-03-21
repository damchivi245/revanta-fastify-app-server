import { JwtPayload } from "jsonwebtoken";
import { FastifyRequest } from "fastify";

declare module "fastify" {
  interface FastifyRequest {
    user?: JwtPayload & {
      id: string;
      role: string;
    };
  }
}
