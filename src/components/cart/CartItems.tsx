"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, Trash2, ShoppingBag, Package } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  clearCartAction,
  updateCartQuantityAction,
} from "@/actions/cart.actions";
import Button from "@/components/ui/Button";

export default function CartItems() {
  const router = useRouter();
  const { data: session } = useSession();
  const {
    items,
    _hasHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCartStore();

  if (!_hasHydrated) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Loading your cart...
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;

  const handleIncrease = (productId: string, currentQty: number, variant?: string, stock?: number) => {
    increaseQuantity(productId, variant, stock);
    if (session?.user) {
      const next = Math.min(stock ?? 999, currentQty + 1);
      updateCartQuantityAction(productId, next, variant).catch(() => {});
    }
  };

  const handleDecrease = (productId: string, currentQty: number, variant?: string) => {
    decreaseQuantity(productId, variant);
    if (session?.user) {
      updateCartQuantityAction(productId, currentQty - 1, variant).catch(() => {});
    }
  };

  const handleRemove = (productId: string, variant?: string) => {
    removeItem(productId, variant);
    if (session?.user) {
      updateCartQuantityAction(productId, 0, variant).catch(() => {});
    }
  };

  const handleClear = () => {
    clearCart();
    if (session?.user) {
      clearCartAction().catch(() => {});
    }
  };

  const handleCheckout = () => {
    if (!session?.user) {
      router.push("/login?callbackUrl=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <ShoppingBag size={44} className="mx-auto text-slate-300" />
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Explore our catalog and add items to get started.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Cart Items ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-medium text-rose-600 hover:underline"
          >
            Clear Cart
          </button>
        </div>

        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variant ?? "default"}`}
            className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package size={28} className="text-slate-300" />
                )}
              </div>
              <div>
                <Link
                  href={`/products/${item.productId}`}
                  className="font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {item.name}
                </Link>
                {item.variant && (
                  <p className="text-xs text-slate-500">Variant: {item.variant}</p>
                )}
                <p className="mt-1 text-sm font-medium text-slate-600">
                  ₹{item.price.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1">
                <button
                  type="button"
                  onClick={() =>
                    handleDecrease(item.productId, item.quantity, item.variant)
                  }
                  aria-label="Decrease quantity"
                  className="p-1 text-slate-600 hover:text-slate-900"
                >
                  <Minus size={14} />
                </button>
                <span className="min-w-6 text-center text-sm font-semibold">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleIncrease(
                      item.productId,
                      item.quantity,
                      item.variant,
                      item.stock
                    )
                  }
                  aria-label="Increase quantity"
                  className="p-1 text-slate-600 hover:text-slate-900"
                >
                  <Plus size={14} />
                </button>
              </div>

              <p className="min-w-20 text-right font-semibold text-slate-900">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>

              <button
                type="button"
                onClick={() => handleRemove(item.productId, item.variant)}
                aria-label="Remove item"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Order Summary</h3>
        <div className="mt-4 space-y-3 border-b border-slate-200 pb-4 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Estimated Tax (18%)</span>
            <span>₹{tax.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <div className="mt-4 flex justify-between text-base font-bold text-slate-900">
          <span>Total</span>
          <span>₹{total.toLocaleString("en-IN")}</span>
        </div>

        <Button
          type="button"
          onClick={handleCheckout}
          className="mt-6 w-full"
          size="lg"
        >
          Proceed to Checkout
        </Button>
      </div>
    </div>
  );
}
