import { connectMongoDB } from "@/lib/mongodb";
import Order, { type IOrderDocument } from "@/models/Order";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import {
  isTransitionAllowed,
  STOCK_RESTORE_STATUSES,
} from "@/lib/order-status";
import type {
  IOrder,
  OrderItem,
  OrderStatusType,
  ShippingAddress,
  UserRole,
} from "@/types";

function serializeOrder(doc: IOrderDocument): IOrder {
  const populatedUser = doc.userId as unknown as
    | { _id?: { toString(): string }; name?: string; email?: string }
    | undefined;
  const userIdStr =
    populatedUser && typeof populatedUser === "object" && "name" in populatedUser
      ? populatedUser._id?.toString() ?? ""
      : doc.userId.toString();

  return {
    _id: doc._id.toString(),
    userId: userIdStr,
    userName:
      populatedUser && typeof populatedUser === "object" && "name" in populatedUser
        ? populatedUser.name
        : undefined,
    userEmail:
      populatedUser && typeof populatedUser === "object" && "email" in populatedUser
        ? populatedUser.email
        : undefined,
    orderNumber: doc.orderNumber,
    items: doc.items,
    shippingAddress: doc.shippingAddress,
    paymentMethod: doc.paymentMethod,
    subtotal: doc.subtotal,
    shippingCost: doc.shippingCost,
    tax: doc.tax,
    total: doc.total,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((h) => ({
      status: h.status,
      changedBy: h.changedBy,
      role: h.role,
      note: h.note,
      changedAt: h.changedAt ? new Date(h.changedAt).toISOString() : "",
    })),
    deliveredAt: doc.deliveredAt?.toISOString(),
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

export async function createOrderFromDbCart(params: {
  userId: string;
  shippingAddress: ShippingAddress;
}): Promise<IOrder> {
  await connectMongoDB();

  const cart = await Cart.findOne({ userId: params.userId });
  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const verifiedItems: OrderItem[] = [];

  for (const cartItem of cart.items) {
    const product = await Product.findById(cartItem.productId);
    if (!product || product.isActive === false) {
      throw new Error(`Product "${cartItem.name}" is no longer available.`);
    }
    if (product.stock < cartItem.quantity) {
      throw new Error(
        `Insufficient stock for "${product.name}". Only ${product.stock} available.`
      );
    }
    verifiedItems.push({
      productId: product._id.toString(),
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      variant: cartItem.variant,
      image: product.images[0],
    });
  }

  const subtotal = verifiedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingCost = subtotal >= 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shippingCost + tax;
  const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(
    100 + Math.random() * 900
  )}`;

  const order = await Order.create({
    userId: params.userId,
    orderNumber,
    items: verifiedItems,
    shippingAddress: params.shippingAddress,
    paymentMethod: "COD",
    subtotal,
    shippingCost,
    tax,
    total,
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: params.userId,
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  // Decrease stock
  for (const item of verifiedItems) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear DB cart
  await Cart.findOneAndUpdate({ userId: params.userId }, { items: [] });

  return serializeOrder(order);
}

export async function getUserOrders(
  userId: string,
  statusFilter?: string
): Promise<IOrder[]> {
  await connectMongoDB();
  const query: Record<string, unknown> = { userId };
  if (statusFilter && statusFilter !== "ALL") {
    if (statusFilter === "ACTIVE") {
      query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    } else if (statusFilter === "RETURNS") {
      query.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
    } else {
      query.status = statusFilter;
    }
  }
  const docs = await Order.find(query).sort({ createdAt: -1 });
  return docs.map(serializeOrder);
}

export async function getAllOrdersPaginated(params?: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{ orders: IOrder[]; total: number; totalPages: number }> {
  await connectMongoDB();
  const query: Record<string, unknown> = {};
  if (params?.status && params.status !== "ALL") {
    query.status = params.status;
  }
  if (params?.search) {
    query.$or = [
      { orderNumber: { $regex: params.search, $options: "i" } },
      { "shippingAddress.email": { $regex: params.search, $options: "i" } },
      { "shippingAddress.fullName": { $regex: params.search, $options: "i" } },
    ];
  }

  const page = Math.max(1, params?.page ?? 1);
  const limit = Math.max(1, params?.limit ?? 20);
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(query),
  ]);

  return {
    orders: docs.map(serializeOrder),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(id: string): Promise<IOrder | null> {
  await connectMongoDB();
  if (!id.match(/^[0-9a-fA-F]{24}$/)) return null;
  const doc = await Order.findById(id).populate("userId", "name email");
  return doc ? serializeOrder(doc) : null;
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatusType;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<{ success: boolean; statusCode: number; message?: string; data?: IOrder }> {
  await connectMongoDB();
  if (!params.orderId.match(/^[0-9a-fA-F]{24}$/)) {
    return { success: false, statusCode: 404, message: "Order not found" };
  }

  const order = await Order.findById(params.orderId);
  if (!order) {
    return { success: false, statusCode: 404, message: "Order not found" };
  }

  if (
    params.actorRole === "USER" &&
    order.userId.toString() !== params.actorId
  ) {
    return { success: false, statusCode: 403, message: "Forbidden" };
  }

  const rule = isTransitionAllowed(
    order.status,
    params.nextStatus,
    params.actorRole,
    order.deliveredAt
  );

  if (!rule) {
    return {
      success: false,
      statusCode: 409,
      message: `Transition from ${order.status} to ${params.nextStatus} is not allowed.`,
    };
  }

  if (rule.requiresReason && (!params.note || params.note.trim().length < 3)) {
    return {
      success: false,
      statusCode: 400,
      message: "Please provide a reason (at least 3 characters).",
    };
  }

  const updateFields: Record<string, unknown> = {
    status: params.nextStatus,
  };
  if (params.nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  // Race-condition safe atomic update matching current status
  const updated = await Order.findOneAndUpdate(
    { _id: params.orderId, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: params.nextStatus,
          changedBy: params.actorId,
          role: params.actorRole,
          note: params.note?.trim() || undefined,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    return {
      success: false,
      statusCode: 409,
      message: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  // Restore stock on CANCELLED, REJECTED, or RETURNED
  if (STOCK_RESTORE_STATUSES.includes(params.nextStatus)) {
    for (const item of updated.items) {
      if (item.productId.match(/^[0-9a-fA-F]{24}$/)) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }
  }

  // Revenue Ledger rules: SALE on DELIVERED, REFUND on RETURNED
  if (params.nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      orderId: updated._id,
      type: "SALE",
      amount: updated.total,
      date: new Date(),
    });
  } else if (params.nextStatus === "RETURNED") {
    await RevenueEntry.create({
      orderId: updated._id,
      type: "REFUND",
      amount: -updated.total,
      date: new Date(),
    });
  }

  return {
    success: true,
    statusCode: 200,
    data: serializeOrder(updated),
  };
}
