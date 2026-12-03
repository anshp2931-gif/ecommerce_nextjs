"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  addToUserCart,
  clearUserCart,
  getUserCart,
  mergeAndSyncCart,
  replaceUserCart,
  updateCartItemQuantity,
} from "@/lib/services/cart.service";

export async function getCartAction() {
  const user = await getCurrentUser();
  if (!user) return { success: true, data: [] };
  const items = await getUserCart(user.id);
  return { success: true, data: items };
}

export async function syncCartAction(
  guestItems: { productId: string; quantity: number; variant?: string }[]
) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Not authenticated", data: [] };
  const items = await mergeAndSyncCart(user.id, guestItems);
  revalidatePath("/cart");
  return { success: true, data: items };
}

export async function replaceCartAction(
  items: { productId: string; quantity: number; variant?: string }[]
) {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Not authenticated", data: [] };
  const saved = await replaceUserCart(user.id, items);
  revalidatePath("/cart");
  return { success: true, data: saved };
}

export async function addToCartAction(
  productId: string,
  quantity = 1,
  variant?: string
) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not authenticated" };
  }
  const items = await addToUserCart(user.id, productId, quantity, variant);
  revalidatePath("/cart");
  return { success: true, data: items };
}

export async function updateCartQuantityAction(
  productId: string,
  quantity: number,
  variant?: string
) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not authenticated" };
  }
  const items = await updateCartItemQuantity(
    user.id,
    productId,
    quantity,
    variant
  );
  revalidatePath("/cart");
  return { success: true, data: items };
}

export async function clearCartAction() {
  const user = await getCurrentUser();
  if (!user) return { success: false, message: "Not authenticated" };
  await clearUserCart(user.id);
  revalidatePath("/cart");
  return { success: true };
}
