"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getOrderStatusMeta } from "@/lib/order-status";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatusType } from "@/types";
import Button from "@/components/ui/Button";

interface OrderStatusProps {
  status: OrderStatusType;
  showDescription?: boolean;
}

export default function OrderStatus({
  status,
  showDescription = false,
}: OrderStatusProps) {
  const meta = getOrderStatusMeta(status);

  return (
    <div className="inline-flex flex-col gap-1">
      <span
        className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
      >
        {meta.label}
      </span>
      {showDescription && (
        <p className="text-xs text-slate-500">{meta.description}</p>
      )}
    </div>
  );
}

export function OrderTransitionActions({
  orderId,
  transitions,
}: {
  orderId: string;
  transitions: {
    to: OrderStatusType;
    label: string;
    requiresReason: boolean;
  }[];
}) {
  const router = useRouter();
  const [activeTarget, setActiveTarget] = useState<{
    to: OrderStatusType;
    label: string;
    requiresReason: boolean;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (transitions.length === 0) return null;

  const executeTransition = async (
    to: OrderStatusType,
    note?: string
  ) => {
    setError("");
    setLoading(true);
    try {
      const res = await updateOrderStatusAction({
        orderId,
        nextStatus: to,
        note,
      });
      if (!res.success) {
        setError(res.message || "Could not update order status");
        return;
      }
      setActiveTarget(null);
      setReason("");
      router.refresh();
    } catch {
      setError("Failed to update order status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div role="alert" className="rounded-lg bg-rose-50 p-2.5 text-xs text-rose-600">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {transitions.map((t) => (
          <Button
            key={t.to}
            type="button"
            size="sm"
            variant={
              t.to === "CANCELLED" ||
              t.to === "REJECTED" ||
              t.to === "RETURN_REJECTED"
                ? "danger"
                : t.to === "RETURN_REQUESTED"
                ? "outline"
                : "primary"
            }
            disabled={loading}
            onClick={() => {
              if (t.requiresReason) {
                setActiveTarget(t);
              } else {
                executeTransition(t.to);
              }
            }}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {activeTarget && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-800">
            Confirm: {activeTarget.label}
          </p>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please enter a reason..."
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
          />
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              size="sm"
              isLoading={loading}
              onClick={() => executeTransition(activeTarget.to, reason)}
            >
              Confirm
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setActiveTarget(null);
                setReason("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
