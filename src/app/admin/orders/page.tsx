import Link from "next/link";
import { Search } from "lucide-react";
import { getAllOrdersPaginated } from "@/lib/services/order.service";
import OrderStatus from "@/components/orders/OrderStatus";
import { formatShortDate } from "@/lib/date-ranges";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  "PENDING",
  "ALL",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const page = Number(sp.page || 1);

  const { orders, total, totalPages } = await getAllOrdersPaginated({
    status: activeStatus,
    search: sp.search,
    page,
    limit: 15,
  }).catch(() => ({ orders: [], total: 0, totalPages: 1 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {orders.length} of {total} orders
          </p>
        </div>

        <form action="/admin/orders" method="GET" className="relative flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              name="search"
              defaultValue={sp.search ?? ""}
              placeholder="Order # or customer email..."
              className="rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab}
            href={`/admin/orders?status=${tab}${
              sp.search ? `&search=${encodeURIComponent(sp.search)}` : ""
            }`}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeStatus === tab
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.replace("_", " ")}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {order.orderNumber}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  <div>{order.userName || order.shippingAddress.fullName}</div>
                  {order.userEmail && (
                    <div className="text-xs text-slate-400">
                      {order.userEmail}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {order.createdAt ? formatShortDate(order.createdAt) : "-"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {order.items.length}
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  ₹{order.total.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <OrderStatus status={order.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/orders/${order._id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-slate-500"
                >
                  No orders found in {activeStatus}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const p = idx + 1;
            return (
              <Link
                key={p}
                href={`/admin/orders?status=${activeStatus}&page=${p}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  p === page
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
