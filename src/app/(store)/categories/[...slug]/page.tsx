import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = slug[0] ? decodeURIComponent(slug[0]) : "all";
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const products =
    category === "all"
      ? await getProducts().catch(() => [])
      : await getProducts({ category, subCategory }).catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Category {subCategory ? `/ ${subCategory}` : ""}
          </p>
          <h1 className="mt-1 text-3xl font-bold capitalize text-slate-900">
            {subCategory || category}
          </h1>
        </div>
        <Link
          href="/products"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          View all products →
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <p className="text-sm text-slate-500">
            No products found in &ldquo;{subCategory || category}&rdquo;.
          </p>
        </div>
      )}
    </main>
  );
}
