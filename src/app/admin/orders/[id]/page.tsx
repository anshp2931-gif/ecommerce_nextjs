import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/services/order.service";
import { getAllowedTransitions } from "@/lib/order-status";
import OrderStatus, {
  OrderTransitionActions,
} from "@/components/orders/OrderStatus";
import { formatShortDate } from "@/lib/date-ranges";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const allowedAdminTransitions = getAllowedTransitions(
    order.status,
    "ADMIN",
    order.deliveredAt
  ).map((t) => ({
    to: t.to,
    label: t.label,
    requiresReason: t.requiresReason,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
        </div>
        <OrderStatus status={order.status} showDescription />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">Order Items</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant ?? "default"}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variant ? `Variant: ${item.variant} • ` : ""}
                      Qty: {item.quantity} × ₹
                      {item.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <p className="font-semibold text-slate-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">Status Timeline</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-indigo-100 pl-4">
              {order.statusHistory.map((h, i) => (
                <li key={i} className="relative text-sm">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600" />
                  <p className="font-semibold text-slate-900">
                    {h.status} <span className="text-xs font-normal text-slate-500">({h.role})</span>
                  </p>
                  {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
                  <p className="text-[11px] text-slate-400">
                    {formatShortDate(h.changedAt)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-3 font-semibold text-slate-900">
              Allowed Status Actions
            </h2>
            {allowedAdminTransitions.length > 0 ? (
              <OrderTransitionActions
                orderId={order._id}
                transitions={allowedAdminTransitions}
              />
            ) : (
              <p className="text-xs text-slate-500">
                Terminal status — no further transitions allowed.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
            <h2 className="font-semibold text-slate-900">Customer</h2>
            <p className="mt-2 text-slate-600">
              {order.userName || order.shippingAddress.fullName}
              <br />
              {order.userEmail || order.shippingAddress.email}
              <br />
              {order.shippingAddress.phone}
              <br />
              {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
