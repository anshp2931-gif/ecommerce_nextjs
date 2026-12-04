import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  getAllOrdersPaginated,
  getUserOrders,
} from "@/lib/services/order.service";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;

    if (user.role === "ADMIN") {
      const result = await getAllOrdersPaginated({
        status,
        search: searchParams.get("search") ?? undefined,
        page: Number(searchParams.get("page") || 1),
        limit: Number(searchParams.get("limit") || 20),
      });
      return NextResponse.json({ success: true, data: result.orders });
    }

    const orders = await getUserOrders(user.id, status);
    return NextResponse.json({ success: true, data: orders });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
