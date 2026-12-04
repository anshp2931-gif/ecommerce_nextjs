"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { ShoppingCart, Check } from "lucide-react";
import type { IProduct } from "@/types";
import { useCartStore } from "@/lib/stores/cart.store";
import { addToCartAction } from "@/actions/cart.actions";
import Button from "@/components/ui/Button";

interface AddToCartProps {
  product: IProduct;
  quantity?: number;
  variant?: string;
}

export function ProductPurchasePanel({ product }: { product: IProduct }) {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product.variants?.[0]
  );
  const [qty, setQty] = useState(1);

  return (
    <div className="space-y-4">
      {product.variants && product.variants.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Variant
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSelectedVariant(v)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedVariant === v
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.stock > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Quantity
          </span>
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-3 py-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              -
            </button>
            <span className="min-w-8 text-center text-sm font-semibold">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              className="px-3 py-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              +
            </button>
          </div>
        </div>
      )}

      <AddToCart product={product} quantity={qty} variant={selectedVariant} />
    </div>
  );
}

export default function AddToCart({
  product,
  quantity = 1,
  variant,
}: AddToCartProps) {
  const { data: session } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const selectedVariant = variant ?? product.variants?.[0];

  const handleAdd = async () => {
    if (product.stock <= 0) return;

    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity,
      variant: selectedVariant,
      image: product.images[0],
      stock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);

    if (session?.user) {
      addToCartAction(product._id, quantity, selectedVariant).catch(() => {});
    }
  };

  return (
    <Button
      type="button"
      onClick={handleAdd}
      disabled={product.stock <= 0}
      className="w-full"
      variant={added ? "secondary" : "primary"}
    >
      {product.stock <= 0 ? (
        "Out of Stock"
      ) : added ? (
        <>
          <Check size={16} />
          Added to Cart
        </>
      ) : (
        <>
          <ShoppingCart size={16} />
          Add to Cart
        </>
      )}
    </Button>
  );
}
