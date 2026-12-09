import Link from "next/link";
import { Search } from "lucide-react";
import { getProductsPaginated } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page || 1);

  const { products, total, totalPages } = await getProductsPaginated({
    search: sp.search,
    category: sp.category,
    subCategory: sp.subCategory,
    brand: sp.brand,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    sort: sp.sort,
    page,
    limit: 9,
  }).catch(() => ({ products: [], total: 0, page: 1, limit: 9, totalPages: 1 }));

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">All Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {products.length} of {total} product{total === 1 ? "" : "s"}
          </p>
        </div>

        <form action="/products" method="GET" className="flex flex-wrap gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              name="search"
              defaultValue={sp.search ?? ""}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
            />
          </div>
          <select
            name="sort"
            defaultValue={sp.sort ?? "newest"}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Apply
          </button>
        </form>
      </div>

      {products.length > 0 ? (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              {(() => {
                const buildHref = (p: number) => {
                  const params = new URLSearchParams();
                  if (sp.search) params.set("search", sp.search);
                  if (sp.category) params.set("category", sp.category);
                  if (sp.subCategory) params.set("subCategory", sp.subCategory);
                  if (sp.brand) params.set("brand", sp.brand);
                  if (sp.minPrice) params.set("minPrice", sp.minPrice);
                  if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
                  if (sp.sort) params.set("sort", sp.sort);
                  params.set("page", String(p));
                  return `/products?${params.toString()}`;
                };

                const pagesToShow = Array.from(
                  new Set(
                    [
                      1,
                      page - 2,
                      page - 1,
                      page,
                      page + 1,
                      page + 2,
                      totalPages,
                    ].filter((p) => p >= 1 && p <= totalPages)
                  )
                ).sort((a, b) => a - b);

                return (
                  <>
                    {page > 1 && (
                      <Link
                        href={buildHref(page - 1)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Prev
                      </Link>
                    )}
                    {pagesToShow.map((p, idx) => {
                      const prev = pagesToShow[idx - 1];
                      return (
                        <span key={p} className="inline-flex items-center gap-2">
                          {prev && p - prev > 1 && (
                            <span className="px-1 text-slate-400">...</span>
                          )}
                          <Link
                            href={buildHref(p)}
                            className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ${
                              p === page
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {p}
                          </Link>
                        </span>
                      );
                    })}
                    {page < totalPages && (
                      <Link
                        href={buildHref(page + 1)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Next
                      </Link>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No products found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filters or searching with another keyword.
          </p>
        </div>
      )}
    </div>
  );
}
