export * from "./user.types";
export * from "./product.types";
export * from "./order.types";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}
