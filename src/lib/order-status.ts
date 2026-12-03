import type { OrderStatusType, UserRole } from "@/types";

export interface OrderStatusMeta {
  label: string;
  badgeClass: string;
  description: string;
  requiresReason?: boolean;
}

export const ORDER_STATUS_META: Record<OrderStatusType, OrderStatusMeta> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed, waiting for admin confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Order accepted and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Order handed to the courier and on the way.",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Order delivered to the customer.",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Order cancelled before shipping.",
    requiresReason: true,
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    description: "Order rejected by admin.",
    requiresReason: true,
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return after delivery.",
    requiresReason: true,
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
    description: "Return approved and item received back.",
    requiresReason: true,
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-pink-100 text-pink-800 border-pink-200",
    description: "Return request was rejected by admin.",
    requiresReason: true,
  },
};

export interface StatusTransitionRule {
  to: OrderStatusType;
  allowedRoles: UserRole[];
  label: string;
  requiresReason: boolean;
}

export const ORDER_TRANSITIONS: Record<OrderStatusType, StatusTransitionRule[]> =
  {
    PENDING: [
      {
        to: "CONFIRMED",
        allowedRoles: ["ADMIN"],
        label: "Confirm Order",
        requiresReason: false,
      },
      {
        to: "REJECTED",
        allowedRoles: ["ADMIN"],
        label: "Reject Order",
        requiresReason: true,
      },
      {
        to: "CANCELLED",
        allowedRoles: ["USER", "ADMIN"],
        label: "Cancel Order",
        requiresReason: true,
      },
    ],
    CONFIRMED: [
      {
        to: "SHIPPED",
        allowedRoles: ["ADMIN"],
        label: "Mark Shipped",
        requiresReason: false,
      },
      {
        to: "REJECTED",
        allowedRoles: ["ADMIN"],
        label: "Reject Order",
        requiresReason: true,
      },
      {
        to: "CANCELLED",
        allowedRoles: ["USER", "ADMIN"],
        label: "Cancel Order",
        requiresReason: true,
      },
    ],
    SHIPPED: [
      {
        to: "DELIVERED",
        allowedRoles: ["ADMIN"],
        label: "Mark Delivered",
        requiresReason: false,
      },
    ],
    DELIVERED: [
      {
        to: "RETURN_REQUESTED",
        allowedRoles: ["USER"],
        label: "Request Return",
        requiresReason: true,
      },
    ],
    RETURN_REQUESTED: [
      {
        to: "RETURNED",
        allowedRoles: ["ADMIN"],
        label: "Approve Return",
        requiresReason: true,
      },
      {
        to: "RETURN_REJECTED",
        allowedRoles: ["ADMIN"],
        label: "Reject Return",
        requiresReason: true,
      },
    ],
    CANCELLED: [],
    REJECTED: [],
    RETURNED: [],
    RETURN_REJECTED: [],
  };

export const TERMINAL_STATUSES: OrderStatusType[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatusType[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const RETURN_WINDOW_DAYS = 7;

export function isWithinReturnWindow(deliveredAt?: string | Date): boolean {
  if (!deliveredAt) return false;
  const delivered = new Date(deliveredAt).getTime();
  const diffDays = (Date.now() - delivered) / (1000 * 60 * 60 * 24);
  return diffDays <= RETURN_WINDOW_DAYS;
}

export function getAllowedTransitions(
  currentStatus: OrderStatusType,
  role: UserRole,
  deliveredAt?: string | Date
): StatusTransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (
      currentStatus === "DELIVERED" &&
      rule.to === "RETURN_REQUESTED" &&
      !isWithinReturnWindow(deliveredAt)
    ) {
      return false;
    }
    return true;
  });
}

export function isTransitionAllowed(
  from: OrderStatusType,
  to: OrderStatusType,
  role: UserRole,
  deliveredAt?: string | Date
): StatusTransitionRule | null {
  const allowed = getAllowedTransitions(from, role, deliveredAt);
  return allowed.find((r) => r.to === to) ?? null;
}

export function getOrderStatusMeta(status: OrderStatusType): OrderStatusMeta {
  return ORDER_STATUS_META[status] ?? ORDER_STATUS_META.PENDING;
}

export const ALL_ORDER_STATUSES: OrderStatusType[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];
