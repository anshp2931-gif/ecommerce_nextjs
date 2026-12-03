"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import { productSchema } from "@/lib/validations/product.schema";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";

export async function createProductAction(formData: unknown) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required" };
  }

  const parsed = productSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin/products");
    return { success: true, message: "Product created", data: product };
  } catch {
    return { success: false, message: "Failed to create product (slug may already exist)" };
  }
}

export async function updateProductAction(id: string, formData: unknown) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required" };
  }

  const parsed = productSchema.partial().safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await updateProduct(id, parsed.data);
    if (!product) {
      return { success: false, message: "Product not found" };
    }
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");
    return { success: true, message: "Product updated", data: product };
  } catch {
    return { success: false, message: "Failed to update product" };
  }
}

export async function deleteProductAction(id: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Unauthorized: Admin access required" };
  }

  try {
    const result = await deleteProduct(id);
    if (!result.deleted) {
      return { success: false, message: "Product not found" };
    }
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");
    return {
      success: true,
      message: result.softDeleted
        ? "Product archived (has existing orders)"
        : "Product deleted",
    };
  } catch {
    return { success: false, message: "Failed to delete product" };
  }
}
