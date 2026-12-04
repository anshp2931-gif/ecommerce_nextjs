"use client";

import Link from "next/link";
import { Heart, Package, Star } from "lucide-react";
import type { IProduct } from "@/types";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import AddToCart from "@/components/cart/AddToCart";

interface ProductCardProps {
  product: IProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const wishlistItems = useWishlistStore((state) => state.items);
  const wishlistHydrated = useWishlistStore((state) => state._hasHydrated);
  const toggleWishlist = useWishlistStore((state) => state.toggleItem);

  const isWishlisted =
    wishlistHydrated && wishlistItems.some((item) => item._id === product._id);

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex h-52 items-center justify-center bg-slate-100">
        <Link
          href={`/products/${product._id}`}
          className="flex h-full w-full items-center justify-center"
        >
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={56} className="text-slate-300" />
          )}
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-sm transition hover:scale-105"
        >
          <Heart
            size={18}
            className={
              isWishlisted ? "fill-rose-500 text-rose-500" : "text-slate-500"
            }
          />
        </button>

        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span className="absolute left-3 top-3 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            Sale
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="capitalize">
            {product.brand ? `${product.brand} • ` : ""}
            {product.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-2 line-clamp-1 text-base font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-lg font-bold text-slate-900">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">
              ₹{product.compareAtPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="mt-4">
          <AddToCart product={product} />
        </div>
      </div>
    </div>
  );
}
