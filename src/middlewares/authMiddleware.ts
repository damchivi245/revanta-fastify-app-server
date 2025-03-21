import { FastifyReply, FastifyRequest } from "fastify";
import jwt, { JwtPayload, TokenExpiredError } from "jsonwebtoken";

// Middleware xác thực JWT
export const verifyToken = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return reply.status(401).send({ message: "Token not found" });
    }
    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return reply.status(500).send({ message: "JWT_SECRET is not defined" });
    }

    const decoded = jwt.verify(token, secret) as JwtPayload & {
      id: string;
      role: string;
    };
    request.user = decoded; // Lưu thông tin user vào request
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      return reply.status(401).send({ message: "AccessToken expired" });
    }
    return reply.status(403).send({ message: "Invalid AccessToken" });
  }
};

// Middleware kiểm tra quyền
export const checkRole = (allowedRoles: string[]) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.status(401).send({ error: "Unauthorized" });
    }

    if (!allowedRoles.includes((request.user as { role: string }).role)) {
      return reply.status(403).send({
        error: "Forbidden",
        message: `Your role '${
          (request.user as { role: string }).role
        }' does not have permission`,
      });
    }
  };
};
