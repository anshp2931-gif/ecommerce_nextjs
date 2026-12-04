import Link from "next/link";
import { getCategories } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesIndexPage() {
  const categories = await getCategories().catch(() => []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Browse Categories</h1>
      <p className="mt-1 text-sm text-slate-500">
        Explore products organized by category.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/categories/${encodeURIComponent(cat)}`}
            className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <h2 className="text-xl font-bold capitalize text-slate-900">
              {cat}
            </h2>
            <p className="mt-2 text-sm text-indigo-600">Explore {cat} →</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
