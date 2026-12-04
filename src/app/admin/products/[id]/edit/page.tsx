import { notFound, redirect } from "next/navigation";
import { getProductById } from "@/lib/services/product.service";
import { updateProductAction } from "@/actions/product.actions";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  async function handleUpdate(formData: FormData) {
    "use server";
    const imageUrl = String(formData.get("image") || "").trim();
    const variantsRaw = String(formData.get("variants") || "");
    const variants = variantsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateProductAction(id, {
      name: String(formData.get("name") || ""),
      slug: String(formData.get("slug") || ""),
      description: String(formData.get("description") || ""),
      price: Number(formData.get("price") || 0),
      category: String(formData.get("category") || "electronics"),
      subCategory: String(formData.get("subCategory") || "") || undefined,
      brand: String(formData.get("brand") || "") || undefined,
      variants,
      images: imageUrl ? [imageUrl] : [],
      stock: Number(formData.get("stock") || 0),
      featured: formData.get("featured") === "on",
      isActive: formData.get("isActive") === "on",
    });

    if (res.success) {
      redirect("/admin/products");
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Edit Product</h1>
      <form
        action={handleUpdate}
        className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Product Name
          </label>
          <input
            name="name"
            required
            defaultValue={product.name}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Slug
            </label>
            <input
              name="slug"
              required
              defaultValue={product.slug}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Brand
            </label>
            <input
              name="brand"
              defaultValue={product.brand ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              name="category"
              required
              defaultValue={product.category}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Subcategory
            </label>
            <input
              name="subCategory"
              defaultValue={product.subCategory ?? ""}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Price (₹)
            </label>
            <input
              name="price"
              type="number"
              min="0"
              required
              defaultValue={product.price}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Stock
            </label>
            <input
              name="stock"
              type="number"
              min="0"
              required
              defaultValue={product.stock}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Variants (comma-separated)
          </label>
          <input
            name="variants"
            defaultValue={product.variants.join(", ")}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Image URL
          </label>
          <input
            name="image"
            defaultValue={product.images[0] ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            name="description"
            rows={4}
            required
            defaultValue={product.description}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />
        </div>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={product.featured}
              className="h-4 w-4 rounded"
            />
            Featured product
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={product.isActive}
              className="h-4 w-4 rounded"
            />
            Active on storefront
          </label>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
