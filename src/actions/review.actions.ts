"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review.schema";
import {
  deleteReviewByActor,
  upsertUserReview,
} from "@/lib/services/review.service";

export async function createOrUpdateReviewAction(formData: unknown) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please sign in to write a review." };
  }

  const parsed = reviewSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid review submission",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const res = await upsertUserReview({
    productId: parsed.data.productId,
    userId: user.id,
    userName: user.name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  if (res.success) {
    revalidatePath(`/products/${parsed.data.productId}`);
    revalidatePath("/admin/reviews");
  }

  return res;
}

export async function deleteReviewAction(reviewId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized" };
  }

  const res = await deleteReviewByActor(reviewId, user.id, user.role);
  if (res.success) {
    if (res.productId) revalidatePath(`/products/${res.productId}`);
    revalidatePath("/admin/reviews");
  }
  return res;
}
