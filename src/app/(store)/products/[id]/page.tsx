import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Package, Star, ArrowLeft, ShieldCheck, Trash2 } from "lucide-react";
import {
  getProductById,
  getProducts,
  getRelatedProducts,
} from "@/lib/services/product.service";
import {
  canUserReviewProduct,
  getProductReviews,
} from "@/lib/services/review.service";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  createOrUpdateReviewAction,
  deleteReviewAction,
} from "@/actions/review.actions";
import { ProductPurchasePanel } from "@/components/cart/AddToCart";
import ProductCard from "@/components/store/ProductCard";
import { formatShortDate } from "@/lib/date-ranges";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const products = await getProducts({ limit: 10 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

async function ReviewsSection({ productId }: { productId: string }) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId).catch(() => []),
    getCurrentUser(),
  ]);

  const canReview = user
    ? await canUserReviewProduct(user.id, productId).catch(() => false)
    : false;
  const existingUserReview = user
    ? reviews.find((r) => r.userId === user.id)
    : undefined;

  async function submitReview(formData: FormData) {
    "use server";
    await createOrUpdateReviewAction({
      productId,
      rating: Number(formData.get("rating") || 5),
      comment: String(formData.get("comment") || ""),
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Customer Reviews ({reviews.length})
        </h2>
        {reviews.length > 0 ? (
          <div className="mt-6 space-y-4">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {review.userName}
                    </span>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <ShieldCheck size={12} />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star
                        size={14}
                        className="fill-amber-400 text-amber-400"
                      />
                      {review.rating}/5
                    </span>
                    {user && (user.id === review.userId || user.role === "ADMIN") && (
                      <form
                        action={async () => {
                          "use server";
                          await deleteReviewAction(review._id);
                        }}
                      >
                        <button
                          type="submit"
                          aria-label="Delete review"
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
                {review.createdAt && (
                  <p className="mt-2 text-xs text-slate-400">
                    {formatShortDate(review.createdAt)}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            No reviews yet for this product.
          </p>
        )}
      </div>

      <div className="h-fit rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-slate-900">
          {existingUserReview ? "Edit Your Review" : "Write a Review"}
        </h3>
        {canReview ? (
          <form action={submitReview} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="rating"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Rating
              </label>
              <select
                id="rating"
                name="rating"
                defaultValue={String(existingUserReview?.rating ?? 5)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Very Good</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Fair</option>
                <option value="1">1 - Poor</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="comment"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Your Review
              </label>
              <textarea
                id="comment"
                name="comment"
                rows={3}
                required
                minLength={5}
                defaultValue={existingUserReview?.comment ?? ""}
                placeholder="Share your experience with this product..."
                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {existingUserReview ? "Update Review" : "Submit Review"}
            </button>
          </form>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Only verified buyers whose order has been delivered can write a
            review for this product.
          </p>
        )}
      </div>
    </div>
  );
}

async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 3).catch(
    () => []
  );
  if (related.length === 0) return null;

  return (
    <section className="mt-14 border-t border-slate-200 pt-10">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product || product.isActive === false) {
    notFound();
  }

  return (
    <div>
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to Products
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="flex h-96 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={96} className="text-slate-300" />
          )}
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
              {product.category}
            </span>
            {product.subCategory && (
              <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">
                {product.subCategory}
              </span>
            )}
            {product.brand && (
              <span className="text-xs font-medium text-slate-500">
                by {product.brand}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
              <Star size={16} className="fill-amber-400 text-amber-400" />
              {product.rating.toFixed(1)}
            </span>
            <span>({product.numReviews} reviews)</span>
            <span>•</span>
            <span
              className={
                product.stock > 0 ? "text-emerald-600" : "text-rose-600"
              }
            >
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Out of stock"}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-lg text-slate-400 line-through">
                ₹{product.compareAtPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-slate-600">
            {product.description}
          </p>

          <div className="mt-8 max-w-sm">
            <ProductPurchasePanel product={product} />
          </div>
        </div>
      </div>

      <section className="mt-16 border-t border-slate-200 pt-10">
        <Suspense
          fallback={
            <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
          }
        >
          <ReviewsSection productId={product._id} />
        </Suspense>
      </section>

      <Suspense
        fallback={
          <div className="mt-10 h-40 animate-pulse rounded-xl bg-slate-100" />
        }
      >
        <RelatedProductsSection
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
