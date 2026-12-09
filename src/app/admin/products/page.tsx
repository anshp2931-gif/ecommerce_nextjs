import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { getProductsPaginated } from "@/lib/services/product.service";
import { deleteProductAction } from "@/actions/product.actions";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const { products, total, totalPages } = await getProductsPaginated({
    includeInactive: true,
    search: sp.search,
    page,
    limit: 15,
  }).catch(() => ({ products: [], total: 0, page: 1, limit: 15, totalPages: 1 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your store inventory ({total} total)
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">
                  {product.name}
                  {product.brand && (
                    <span className="ml-2 text-xs text-slate-400">
                      ({product.brand})
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">
                  {product.category}
                  {product.subCategory ? ` / ${product.subCategory}` : ""}
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  ₹{product.price.toLocaleString("en-IN")}
                </td>
                <td className="px-4 py-3 text-slate-600">{product.stock}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      product.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {product.isActive ? "Active" : "Archived"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </Link>
                    <form
                      action={async () => {
                        "use server";
                        await deleteProductAction(product._id);
                      }}
                    >
                      <button
                        type="submit"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-slate-500"
                >
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/admin/products?page=${page - 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
            >
              Prev
            </Link>
          )}
          {Array.from(
            new Set(
              [1, page - 1, page, page + 1, totalPages].filter(
                (p) => p >= 1 && p <= totalPages
              )
            )
          )
            .sort((a, b) => a - b)
            .map((p) => (
              <Link
                key={p}
                href={`/admin/products?page=${p}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  page === p
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
              >
                {p}
              </Link>
            ))}
          {page < totalPages && (
            <Link
              href={`/admin/products?page=${page + 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
