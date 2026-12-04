"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import ProductCard from "@/components/store/ProductCard";

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlistStore();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs font-medium text-rose-600 hover:underline"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Heart size={40} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">
            Your wishlist is empty. Save products you love while browsing.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Products
          </Link>
        </div>
      )}
    </div>
  );
}
