import { connectMongoDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { OrderItem } from "@/types";

async function validateAndNormalizeItems(
  rawItems: { productId: string; quantity: number; variant?: string }[]
): Promise<OrderItem[]> {
  const validItems: OrderItem[] = [];
  for (const raw of rawItems) {
    if (!raw.productId || !raw.productId.match(/^[0-9a-fA-F]{24}$/)) continue;
    const product = await Product.findById(raw.productId);
    if (!product || product.isActive === false || product.stock <= 0) continue;

    const qty = Math.max(1, Math.min(product.stock, Math.floor(raw.quantity)));
    const existing = validItems.find(
      (i) =>
        i.productId === product._id.toString() &&
        (i.variant ?? "") === (raw.variant ?? "")
    );
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty);
    } else {
      validItems.push({
        productId: product._id.toString(),
        name: product.name,
        price: product.price,
        quantity: qty,
        variant: raw.variant,
        image: product.images[0],
        stock: product.stock,
      });
    }
  }
  return validItems;
}

export async function getUserCart(userId: string): Promise<OrderItem[]> {
  await connectMongoDB();
  const cart = await Cart.findOne({ userId });
  if (!cart || cart.items.length === 0) return [];
  return validateAndNormalizeItems(
    cart.items.map((item) => ({
      productId: item.productId.toString(),
      quantity: item.quantity,
      variant: item.variant,
    }))
  );
}

export async function mergeAndSyncCart(
  userId: string,
  guestItems: { productId: string; quantity: number; variant?: string }[]
): Promise<OrderItem[]> {
  await connectMongoDB();
  const cart = await Cart.findOne({ userId });
  const existingItems = (cart?.items ?? []).map((i) => ({
    productId: i.productId.toString(),
    quantity: i.quantity,
    variant: i.variant,
  }));

  const combined = [...existingItems, ...guestItems];
  const merged = await validateAndNormalizeItems(combined);

  await Cart.findOneAndUpdate(
    { userId },
    {
      items: merged.map((m) => ({
        productId: m.productId,
        name: m.name,
        price: m.price,
        quantity: m.quantity,
        variant: m.variant,
        image: m.image,
      })),
    },
    { upsert: true, new: true }
  );

  return merged;
}

export async function replaceUserCart(
  userId: string,
  items: { productId: string; quantity: number; variant?: string }[]
): Promise<OrderItem[]> {
  await connectMongoDB();
  const normalized = await validateAndNormalizeItems(items);
  await Cart.findOneAndUpdate(
    { userId },
    {
      items: normalized.map((m) => ({
        productId: m.productId,
        name: m.name,
        price: m.price,
        quantity: m.quantity,
        variant: m.variant,
        image: m.image,
      })),
    },
    { upsert: true, new: true }
  );
  return normalized;
}

export async function addToUserCart(
  userId: string,
  productId: string,
  quantity = 1,
  variant?: string
): Promise<OrderItem[]> {
  return mergeAndSyncCart(userId, [{ productId, quantity, variant }]);
}

export async function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
  variant?: string
): Promise<OrderItem[]> {
  await connectMongoDB();
  const cart = await Cart.findOne({ userId });
  if (!cart) return [];

  const updated = cart.items
    .map((item) => {
      if (
        item.productId.toString() === productId &&
        (item.variant ?? "") === (variant ?? "")
      ) {
        return {
          productId: item.productId.toString(),
          quantity,
          variant: item.variant,
        };
      }
      return {
        productId: item.productId.toString(),
        quantity: item.quantity,
        variant: item.variant,
      };
    })
    .filter((i) => i.quantity > 0);

  return replaceUserCart(userId, updated);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectMongoDB();
  await Cart.findOneAndUpdate({ userId }, { items: [] });
}
