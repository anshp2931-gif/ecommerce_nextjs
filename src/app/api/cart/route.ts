import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  clearUserCart,
  getUserCart,
  mergeAndSyncCart,
  replaceUserCart,
} from "@/lib/services/cart.service";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    const items = await getUserCart(user.id);
    return NextResponse.json({ success: true, data: items });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to load cart" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    let body: {
      items?: { productId: string; quantity: number; variant?: string }[];
      merge?: boolean;
    };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON body" },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = body.merge
      ? await mergeAndSyncCart(user.id, rawItems)
      : await replaceUserCart(user.id, rawItems);
    return NextResponse.json({ success: true, data: items });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to update cart" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    await clearUserCart(user.id);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
