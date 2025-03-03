export type Role = {
  ADMIN: "ADMIN";
  USER: "USER";
};

export interface UserInput {
  email: string;
  password: string;
  role: String;
  firstName?: string | null;
  lastName?: string | null;
  address?: string | null;
  phone?: string | null;
}
