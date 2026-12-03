import { connectMongoDB } from "@/lib/mongodb";
import Review, { type IReviewDocument } from "@/models/Review";
import Product from "@/models/Product";
import Order from "@/models/Order";
import type { IReview, UserRole } from "@/types";

function serializeReview(doc: IReviewDocument): IReview {
  return {
    _id: doc._id.toString(),
    productId: doc.productId.toString(),
    userId: doc.userId.toString(),
    userName: doc.userName,
    rating: doc.rating,
    comment: doc.comment,
    verifiedPurchase: doc.verifiedPurchase ?? true,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

async function recalculateProductRating(productId: string) {
  const allReviews = await Review.find({ productId });
  const numReviews = allReviews.length;
  const avgRating =
    numReviews > 0
      ? Number(
          (
            allReviews.reduce((acc, r) => acc + r.rating, 0) / numReviews
          ).toFixed(1)
        )
      : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avgRating,
    numReviews,
  });
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  await connectMongoDB();
  const deliveredOrder = await Order.exists({
    userId,
    status: "DELIVERED",
    "items.productId": productId,
  });
  return Boolean(deliveredOrder);
}

export async function getProductReviews(productId: string): Promise<IReview[]> {
  await connectMongoDB();
  if (!productId.match(/^[0-9a-fA-F]{24}$/)) return [];
  const docs = await Review.find({ productId }).sort({ createdAt: -1 });
  return docs.map(serializeReview);
}

export async function getAllReviews(): Promise<IReview[]> {
  await connectMongoDB();
  const docs = await Review.find().sort({ createdAt: -1 });
  return docs.map(serializeReview);
}

export async function upsertUserReview(params: {
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
}): Promise<{ success: boolean; message?: string; data?: IReview }> {
  await connectMongoDB();
  const eligible = await canUserReviewProduct(params.userId, params.productId);
  if (!eligible) {
    return {
      success: false,
      message: "Only customers who have received this product can leave a review.",
    };
  }

  const doc = await Review.findOneAndUpdate(
    { productId: params.productId, userId: params.userId },
    {
      userName: params.userName,
      rating: params.rating,
      comment: params.comment.trim(),
      verifiedPurchase: true,
    },
    { upsert: true, new: true, runValidators: true }
  );

  await recalculateProductRating(params.productId);

  return { success: true, data: serializeReview(doc) };
}

export async function deleteReviewByActor(
  reviewId: string,
  actorId: string,
  actorRole: UserRole
): Promise<{ success: boolean; message?: string; productId?: string }> {
  await connectMongoDB();
  const review = await Review.findById(reviewId);
  if (!review) {
    return { success: false, message: "Review not found" };
  }

  if (actorRole !== "ADMIN" && review.userId.toString() !== actorId) {
    return { success: false, message: "You can only delete your own review" };
  }

  const productId = review.productId.toString();
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);
  return { success: true, productId };
}
