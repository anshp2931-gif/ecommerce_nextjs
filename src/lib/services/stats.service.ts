import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";
import Order from "@/models/Order";
import RevenueEntry from "@/models/RevenueEntry";
import {
  getTodayRange,
  getYesterdayRange,
  getThisWeekRange,
  getLastWeekRange,
} from "@/lib/date-ranges";

export interface AdminStats {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  deliveredOrders: number;
  cancelledRejectedOrders: number;
  returnRequestedOrders: number;
  todayRevenue: number;
  yesterdayRevenue: number;
  thisWeekRevenue: number;
  lastWeekRevenue: number;
  totalRevenue: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockProducts: { _id: string; name: string; stock: number }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
}

async function sumRevenueBetween(startDate: Date, endDate: Date): Promise<number> {
  const result = await RevenueEntry.aggregate<{ total: number }>([
    {
      $match: {
        createdAt: { $gte: startDate, $lt: endDate },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);
  return result[0]?.total ?? 0;
}

export async function getAdminStats(): Promise<AdminStats> {
  await connectMongoDB();

  const today = getTodayRange();
  const yesterday = getYesterdayRange();
  const thisWeek = getThisWeekRange();
  const lastWeek = getLastWeekRange();

  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledRejectedOrders,
    returnRequestedOrders,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    sumRevenueBetween(today.startDate, new Date(today.endDate.getTime() + 1)),
    sumRevenueBetween(yesterday.startDate, yesterday.endDate),
    sumRevenueBetween(
      thisWeek.startDate,
      new Date(thisWeek.endDate.getTime() + 1)
    ),
    sumRevenueBetween(lastWeek.startDate, lastWeek.endDate),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Product.countDocuments({ isActive: { $ne: false } }),
    User.countDocuments({ role: { $in: ["USER", "customer"] } }),
    Product.find({ isActive: { $ne: false }, stock: { $lte: 5 } })
      .select("name stock")
      .sort({ stock: 1 })
      .limit(5)
      .lean(),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select("orderNumber shippingAddress.fullName total status createdAt")
      .lean(),
  ]);

  return {
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledRejectedOrders,
    returnRequestedOrders,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenue: totalRevAgg[0]?.total ?? 0,
    totalProducts,
    totalCustomers,
    lowStockProducts: lowStockDocs.map((p) => ({
      _id: String(p._id),
      name: p.name,
      stock: p.stock,
    })),
    recentOrders: recentOrderDocs.map((o) => ({
      _id: String(o._id),
      orderNumber: o.orderNumber,
      customerName: o.shippingAddress?.fullName ?? "Customer",
      total: o.total,
      status: o.status,
      createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : "",
    })),
  };
}
