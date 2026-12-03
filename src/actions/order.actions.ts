"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import { checkoutSchema } from "@/lib/validations/checkout.schema";
import {
  createOrderFromDbCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import type { OrderStatusType } from "@/types";

export async function placeOrderAction(shipping: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(shipping);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const order = await createOrderFromDbCart({
      userId: user.id,
      shippingAddress: {
        fullName: parsed.data.fullName,
        email: parsed.data.email || user.email,
        phone: parsed.data.phone,
        address: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        postalCode: parsed.data.postalCode,
        country: parsed.data.country,
      },
    });

    revalidatePath("/cart");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { success: true, message: "Order placed!", data: order };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Could not place order.",
    };
  }
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  nextStatus: OrderStatusType;
  note?: string;
}) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized" };
  }

  const res = await transitionOrderStatus({
    orderId: params.orderId,
    nextStatus: params.nextStatus,
    actorId: user.id,
    actorRole: user.role,
    note: params.note,
  });

  if (res.success) {
    revalidatePath("/orders");
    revalidatePath(`/orders/${params.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${params.orderId}`);
  }

  return res;
}
