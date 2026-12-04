import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { getCategories, getProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredProducts, newArrivals, categories] = await Promise.all([
    getProducts({ featured: true, limit: 6 }).catch(() => []),
    getProducts({ sort: "newest", limit: 3 }).catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Sparkles size={14} />
              New Season Collection 2026
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Discover gear crafted for everyday performance.
            </h1>
            <p className="mt-5 text-lg leading-7 text-indigo-100">
              Shop electronics, accessories, and lifestyle essentials with fast
              shipping, Cash on Delivery, and effortless order tracking.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
              >
                Shop All Products
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Truck size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Free Express Shipping
              </p>
              <p className="text-xs text-slate-500">On orders above ₹999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Cash on Delivery
              </p>
              <p className="text-xs text-slate-500">
                Pay securely at your doorstep
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                7-Day Returns
              </p>
              <p className="text-xs text-slate-500">
                Easy return requests from My Orders
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/categories/${encodeURIComponent(cat)}`}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold capitalize text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600"
              >
                {cat}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Handpicked favorites from our catalog.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(featuredProducts.length > 0 ? featuredProducts : newArrivals).map(
            (product) => (
              <ProductCard key={product._id} product={product} />
            )
          )}
        </div>
      </section>
    </main>
  );
}
