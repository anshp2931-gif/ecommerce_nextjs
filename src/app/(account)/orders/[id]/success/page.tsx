import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import OrderStatus from "@/components/orders/OrderStatus";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        Order Placed Successfully!
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Order Number:{" "}
        <span className="font-semibold text-slate-900">{order.orderNumber}</span>
      </p>

      <div className="mt-4 flex justify-center">
        <OrderStatus status={order.status} />
      </div>

      <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left text-sm">
        <p className="font-semibold text-slate-900">Items ({order.items.length})</p>
        <div className="mt-2 space-y-1 text-slate-600">
          {order.items.map((item) => (
            <div
              key={`${item.productId}-${item.variant ?? "default"}`}
              className="flex justify-between"
            >
              <span>
                {item.name} × {item.quantity}
              </span>
              <span className="font-medium text-slate-900">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
          <span>Total (COD)</span>
          <span>₹{order.total.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
