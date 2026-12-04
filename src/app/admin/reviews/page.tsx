import { Trash2, Star } from "lucide-react";
import { getAllReviews } from "@/lib/services/review.service";
import { deleteReviewAction } from "@/actions/review.actions";
import { formatShortDate } from "@/lib/date-ranges";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAllReviews().catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="mt-1 text-sm text-slate-500">
          Moderate customer product reviews ({reviews.length})
        </p>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div
            key={review._id}
            className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-slate-900">
                  {review.userName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                  <Star size={13} className="fill-amber-400 text-amber-400" />
                  {review.rating}/5
                </span>
                {review.createdAt && (
                  <span className="text-xs text-slate-400">
                    {formatShortDate(review.createdAt)}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
            </div>

            <form
              action={async () => {
                "use server";
                await deleteReviewAction(review._id);
              }}
            >
              <button
                type="submit"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                title="Delete review"
              >
                <Trash2 size={16} />
              </button>
            </form>
          </div>
        ))}

        {reviews.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No customer reviews yet.
          </div>
        )}
      </div>
    </div>
  );
}
