import Link from "next/link";
import { getFilterMeta } from "@/lib/services/product.service";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories, subCategories, brands } = await getFilterMeta().catch(() => ({
    categories: [],
    subCategories: [],
    brands: [],
  }));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 space-y-6 lg:w-64">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Filters
            </h2>
            <Link
              href="/products"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Reset
            </Link>
          </div>

          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase text-slate-500">
              Categories
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <Link
                  href="/products"
                  className="text-slate-700 hover:text-indigo-600"
                >
                  All Products
                </Link>
              </li>
              {categories.slice(0, 15).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/products?category=${encodeURIComponent(cat)}`}
                    className="capitalize text-slate-600 hover:text-indigo-600"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {subCategories.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase text-slate-500">
                Subcategories
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {subCategories.slice(0, 15).map((sub) => (
                  <li key={sub}>
                    <Link
                      href={`/products?subCategory=${encodeURIComponent(sub)}`}
                      className="capitalize text-slate-600 hover:text-indigo-600"
                    >
                      {sub}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {brands.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase text-slate-500">
                Brands
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {brands.slice(0, 15).map((b) => (
                  <li key={b}>
                    <Link
                      href={`/products?brand=${encodeURIComponent(b)}`}
                      className="text-slate-600 hover:text-indigo-600"
                    >
                      {b}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase text-slate-500">
              Price Range
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              <li>
                <Link
                  href="/products?maxPrice=2000"
                  className="hover:text-indigo-600"
                >
                  Under ₹2,000
                </Link>
              </li>
              <li>
                <Link
                  href="/products?minPrice=2000&maxPrice=5000"
                  className="hover:text-indigo-600"
                >
                  ₹2,000 – ₹5,000
                </Link>
              </li>
              <li>
                <Link
                  href="/products?minPrice=5000"
                  className="hover:text-indigo-600"
                >
                  Above ₹5,000
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
