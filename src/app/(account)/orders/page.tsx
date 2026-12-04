import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import OrderStatus from "@/components/orders/OrderStatus";
import { formatShortDate } from "@/lib/date-ranges";

export const dynamic = "force-dynamic";

const FILTER_TABS = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "RETURNS", label: "Returns" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/orders");
  const { status = "ALL" } = await searchParams;
  const orders = await getUserOrders(user.id, status).catch(() => []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "ALL" ? "/orders" : `/orders?status=${tab.key}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              status === tab.key
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {orders.length > 0 ? (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">
                    {order.orderNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {order.createdAt ? formatShortDate(order.createdAt) : ""} •{" "}
                    {order.items.length} item
                    {order.items.length === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <OrderStatus status={order.status} />
                  <span className="text-base font-bold text-slate-900">
                    ₹{order.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-500">
            No orders found for this filter.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
}
