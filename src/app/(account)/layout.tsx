import Link from "next/link";
import { Package, Heart, CreditCard } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Account
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">
            {user.name}
          </p>
          <p className="truncate text-xs text-slate-500">{user.email}</p>

          <nav className="mt-5 flex flex-col gap-1 border-t border-slate-100 pt-4 text-sm font-medium text-slate-600">
            <Link
              href="/orders"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-indigo-600"
            >
              <Package size={16} />
              My Orders
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-indigo-600"
            >
              <Heart size={16} />
              Wishlist
            </Link>
            <Link
              href="/checkout"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-slate-50 hover:text-indigo-600"
            >
              <CreditCard size={16} />
              Checkout
            </Link>
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
