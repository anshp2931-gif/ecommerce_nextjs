"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCartStore } from "@/lib/stores/cart.store";
import { placeOrderAction } from "@/actions/order.actions";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/lib/validations/checkout.schema";
import Button from "@/components/ui/Button";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, _hasHydrated, clearCart } = useCartStore();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
      paymentMethod: "COD",
    },
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;

  const onSubmit = async (values: CheckoutFormValues) => {
    setServerError("");
    const res = await placeOrderAction(values);
    if (!res.success || !res.data) {
      setServerError(res.message || "Could not place order");
      return;
    }

    clearCart();
    router.push(`/orders/${res.data._id}/success`);
  };

  if (!_hasHydrated) {
    return <p className="text-sm text-slate-500">Loading checkout...</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">
        Payment Method: Cash on Delivery (COD)
      </p>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600"
        >
          {serverError}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Shipping Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="fullName"
                aria-describedby={errors.fullName ? "fullName-err" : undefined}
                {...register("fullName")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {errors.fullName && (
                <p id="fullName-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Phone (10 digits)
              </label>
              <input
                id="phone"
                aria-describedby={errors.phone ? "phone-err" : undefined}
                {...register("phone")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {errors.phone && (
                <p id="phone-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="address"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Street Address
            </label>
            <input
              id="address"
              aria-describedby={errors.address ? "address-err" : undefined}
              {...register("address")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.address && (
              <p id="address-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="city"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                City
              </label>
              <input
                id="city"
                aria-describedby={errors.city ? "city-err" : undefined}
                {...register("city")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {errors.city && (
                <p id="city-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="state"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                State
              </label>
              <input
                id="state"
                aria-describedby={errors.state ? "state-err" : undefined}
                {...register("state")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {errors.state && (
                <p id="state-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="postalCode"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Pincode (6 digits)
              </label>
              <input
                id="postalCode"
                aria-describedby={errors.postalCode ? "postalCode-err" : undefined}
                {...register("postalCode")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              {errors.postalCode && (
                <p id="postalCode-err" role="alert" className="mt-1 text-xs text-rose-600">
                  {errors.postalCode.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 p-3 text-xs font-medium text-indigo-800">
            Payment Method: Cash on Delivery (Pay when your order arrives)
          </div>

          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={items.length === 0}
            className="w-full"
            size="lg"
          >
            Place Order (₹{total.toLocaleString("en-IN")})
          </Button>
        </form>

        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? "default"}`}
                className="flex justify-between"
              >
                <span className="truncate pr-2">
                  {item.name}
                  {item.variant ? ` (${item.variant})` : ""} × {item.quantity}
                </span>
                <span className="font-medium text-slate-900">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (18%)</span>
              <span>₹{tax.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
