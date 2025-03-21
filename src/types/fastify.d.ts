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

declare module "mime-types" {
  const contentType: (type: string) => string | false;
  const lookup: (path: string) => string | false;
  export { contentType, lookup };
}

declare module "nodemailer" {
  import nodemailer from "nodemailer";
  export = nodemailer;
}
