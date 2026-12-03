import type { UserRole } from "./user.types";

export type OrderStatusType =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant?: string;
  image?: string;
  stock?: number;
}

export interface ShippingAddress {
  fullName: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatusType;
  changedBy: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface IOrder {
  _id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: "COD";
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: OrderStatusType;
  statusHistory: OrderStatusHistoryEntry[];
  deliveredAt?: string;
  createdAt?: string;
  updatedAt?: string;
}
