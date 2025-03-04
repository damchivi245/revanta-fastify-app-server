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

export interface IdParams {
  id: string;
}
