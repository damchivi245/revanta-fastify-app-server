import { FastifyInstance, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";

interface AuthRequest extends FastifyRequest {
  user?: { id: string; role: string };
}

const verifyToken = async (req: AuthRequest, reply: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new Error("Không có token");

    const token = authHeader.split(" ")[1]; // Lấy token sau "Bearer "
    const decoded: any = jwt.verify(token, process.env.SECRET_KEY!);

    req.user = decoded; // Thêm thông tin user vào request
  } catch (error) {
    return reply
      .status(401)
      .send({ success: false, message: "Token không hợp lệ" });
  }
};
