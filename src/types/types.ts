import { CreateUserInput } from "../models/user.schema";

export interface ApiResponse<T = CreateUserInput> {
  statusCode: number;
  success: boolean;
  message: string;
  errors?: Error[] | null;
  data?: T | null;
}

export type auth = {
  email: string;
  password: string;
};

export interface FastifyTypedRequest<
  P = {}, // Params (URL Parameters)
  Q = {}, // Query (URL Query Strings)
  B = {}, // Body (Request Body)
  H = {} // Headers (Request Headers)
> {
  Params: P;
  Querystring: Q;
  Body: B;
  Headers: H;
}
