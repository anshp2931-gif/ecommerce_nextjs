import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { getAllowedTransitions } from "@/lib/order-status";
import OrderStatus, {
  OrderTransitionActions,
} from "@/components/orders/OrderStatus";
import { formatShortDate } from "@/lib/date-ranges";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  const allowedUserTransitions = getAllowedTransitions(
    order.status,
    "USER",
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
            href="/orders"
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          {order.createdAt && (
            <p className="text-xs text-slate-500">
              Placed on {formatShortDate(order.createdAt)}
            </p>
          )}
        </div>
        <OrderStatus status={order.status} showDescription />
      </div>

      {allowedUserTransitions.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Order Actions
          </h2>
          <OrderTransitionActions
            orderId={order._id}
            transitions={allowedUserTransitions}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">Items</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant ?? "default"}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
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

          {/* Status Timeline */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-semibold text-slate-900">Status Timeline</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-indigo-100 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600" />
                  <p className="text-sm font-semibold text-slate-900">
                    {entry.status}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      ({entry.role})
                    </span>
                  </p>
                  {entry.note && (
                    <p className="text-xs text-slate-600">Note: {entry.note}</p>
                  )}
                  <p className="text-[11px] text-slate-400">
                    {formatShortDate(entry.changedAt)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
            <h2 className="font-semibold text-slate-900">Shipping Address</h2>
            <p className="mt-2 text-slate-600">
              {order.shippingAddress.fullName}
              <br />
              {order.shippingAddress.phone}
              <br />
              {order.shippingAddress.address}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.country}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm">
            <h2 className="font-semibold text-slate-900">Payment Summary</h2>
            <div className="mt-3 space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="font-medium">Cash on Delivery</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {order.shippingCost === 0 ? "Free" : `₹${order.shippingCost}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>₹{order.tax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>Total</span>
                <span>₹{order.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
