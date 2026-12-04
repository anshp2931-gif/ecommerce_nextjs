import { Suspense } from "react";
import Link from "next/link";
import {
  Users,
  Package,
  ShoppingBag,
  IndianRupee,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { getAdminStats } from "@/lib/services/stats.service";
import OrderStatus from "@/components/orders/OrderStatus";
import { formatShortDate } from "@/lib/date-ranges";
import type { OrderStatusType } from "@/types";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getAdminStats().catch(() => ({
    totalOrders: 0,
    pendingOrders: 0,
    inProgressOrders: 0,
    deliveredOrders: 0,
    cancelledRejectedOrders: 0,
    returnRequestedOrders: 0,
    todayRevenue: 0,
    yesterdayRevenue: 0,
    thisWeekRevenue: 0,
    lastWeekRevenue: 0,
    totalRevenue: 0,
    totalProducts: 0,
    totalCustomers: 0,
    lowStockProducts: [],
    recentOrders: [],
  }));

  const orderCards = [
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Pending",
      value: stats.pendingOrders,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Confirmed / Shipped",
      value: stats.inProgressOrders,
      icon: Package,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Delivered",
      value: stats.deliveredOrders,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancelled / Rejected",
      value: stats.cancelledRejectedOrders,
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
    },
    {
      label: "Return Requests",
      value: stats.returnRequestedOrders,
      icon: RotateCcw,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.todayRevenue },
    { label: "Yesterday's Revenue", value: stats.yesterdayRevenue },
    { label: "This Week", value: stats.thisWeekRevenue },
    { label: "Last Week", value: stats.lastWeekRevenue },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Cards */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600">
            Revenue Ledger (Delivered Sales − Refunds)
          </h2>
          <span className="text-sm font-semibold text-slate-900">
            All-Time: ₹{stats.totalRevenue.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    ₹{card.value.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <IndianRupee size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Status Cards */}
      <div>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-600">
          Order Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {orderCards.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <div className={`rounded-lg p-1.5 ${color}`}>
                  <Icon size={16} />
                </div>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary + Low Stock + Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          {stats.recentOrders.length > 0 ? (
            <div className="divide-y divide-slate-100 text-sm">
              {stats.recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {order.customerName} •{" "}
                      {order.createdAt ? formatShortDate(order.createdAt) : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatus status={order.status as OrderStatusType} />
                    <span className="font-semibold text-slate-900">
                      ₹{order.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No orders yet.</p>
          )}
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Package size={16} />
                <span className="text-xs font-medium">Products</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.totalProducts}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Users size={16} />
                <span className="text-xs font-medium">Customers</span>
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.totalCustomers}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Low Stock Alerts (≤ 5)
              </h2>
            </div>
            {stats.lowStockProducts.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {stats.lowStockProducts.map((p) => (
                  <li
                    key={p._id}
                    className="flex items-center justify-between text-xs"
                  >
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="truncate pr-2 font-medium text-slate-700 hover:text-indigo-600"
                    >
                      {p.name}
                    </Link>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500">All products well stocked.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time order pipeline, revenue ledger, and inventory overview.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl bg-white p-6" />
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
