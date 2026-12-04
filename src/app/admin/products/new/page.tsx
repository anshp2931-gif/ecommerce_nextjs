"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProductAction } from "@/actions/product.actions";
import {
  productSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import Button from "@/components/ui/Button";

export default function NewProductPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [variantsInput, setVariantsInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as never,
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      price: 0,
      category: "electronics",
      subCategory: "",
      brand: "",
      images: [],
      variants: [],
      stock: 10,
      featured: false,
      isActive: true,
    },
  });

  const onSubmit = async (values: ProductFormValues) => {
    setServerError("");
    const parsedVariants = variantsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const images = imageUrl.trim() ? [imageUrl.trim()] : [];

    const res = await createProductAction({
      ...values,
      variants: parsedVariants,
      images,
    });

    if (!res.success) {
      setServerError(res.message || "Could not create product");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900">Add New Product</h1>

      {serverError && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600"
        >
          {serverError}
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="name"
            aria-describedby={errors.name ? "name-err" : undefined}
            {...register("name", {
              onChange: (e) => {
                const autoSlug = String(e.target.value)
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)/g, "");
                setValue("slug", autoSlug);
              },
            })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.name && (
            <p id="name-err" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="slug"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Slug
            </label>
            <input
              id="slug"
              aria-describedby={errors.slug ? "slug-err" : undefined}
              {...register("slug")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.slug && (
              <p id="slug-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.slug.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="brand"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Brand
            </label>
            <input
              id="brand"
              {...register("brand")}
              placeholder="e.g. Sony, Apple"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <input
              id="category"
              aria-describedby={errors.category ? "cat-err" : undefined}
              {...register("category")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.category && (
              <p id="cat-err" role="alert" className="mt-1 text-xs text-rose-600">
                {errors.category.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="subCategory"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Subcategory
            </label>
            <input
              id="subCategory"
              {...register("subCategory")}
              placeholder="e.g. audio, mobile"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="price"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Price (₹)
            </label>
            <input
              id="price"
              type="number"
              {...register("price")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            {errors.price && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {errors.price.message}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="compareAtPrice"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Compare At Price (₹)
            </label>
            <input
              id="compareAtPrice"
              type="number"
              {...register("compareAtPrice")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="stock"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Stock
            </label>
            <input
              id="stock"
              type="number"
              {...register("stock")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="variants"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Variants (comma-separated)
          </label>
          <input
            id="variants"
            value={variantsInput}
            onChange={(e) => setVariantsInput(e.target.value)}
            placeholder="Black, Silver, Blue"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="image"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Image URL (optional)
          </label>
          <input
            id="image"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            aria-describedby={errors.description ? "desc-err" : undefined}
            {...register("description")}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />
          {errors.description && (
            <p id="desc-err" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            {...register("featured")}
            className="h-4 w-4 rounded"
          />
          Featured product
        </label>

        <Button type="submit" isLoading={isSubmitting}>
          Create Product
        </Button>
      </form>
    </div>
  );
}
