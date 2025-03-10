import { Console } from "console";
import { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";

export const verifyToken = async (
  request: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return reply.status(401).send({ message: "Token not found" });
    }

    console.log("Check authHeader", authHeader);
    const token = authHeader.split(" ")[1]; // Bỏ "Bearer "
    if (!process.env.SECRET_KEY) {
      return reply.status(500).send({ message: "JWT_SECRET is not defined" });
    }
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    request.user = decoded; // Lưu thông tin user vào request
  } catch (error) {
    return reply.status(403).send({ message: "Invalid AccessToken" });
  }
};
