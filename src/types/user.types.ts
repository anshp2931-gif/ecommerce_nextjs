export type UserRole = "USER" | "ADMIN";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}
