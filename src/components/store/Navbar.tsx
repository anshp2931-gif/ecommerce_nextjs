"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SessionProvider, useSession, signOut } from "next-auth/react";
import {
  ShoppingCart,
  Heart,
  User,
  LogOut,
  ShieldCheck,
  Package,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { syncCartAction } from "@/actions/cart.actions";

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionProvider>{children}</SessionProvider>;
}

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const cartItems = useCartStore((state) => state.items);
  const cartHydrated = useCartStore((state) => state._hasHydrated);
  const setCartItems = useCartStore((state) => state.setItems);
  const clearCart = useCartStore((state) => state.clearCart);

  const wishlistItems = useWishlistStore((state) => state.items);
  const wishlistHydrated = useWishlistStore((state) => state._hasHydrated);

  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!cartHydrated) return;
    if (status === "authenticated" && session?.user) {
      const userId = (session.user as { id?: string }).id ?? session.user.email ?? "";
      if (userId && syncedUserRef.current !== userId) {
        syncedUserRef.current = userId;
        const guestPayload = useCartStore.getState().items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          variant: i.variant,
        }));
        syncCartAction(guestPayload)
          .then((res) => {
            if (res.success && Array.isArray(res.data)) {
              setCartItems(res.data);
            }
          })
          .catch(() => {});
      }
    } else if (status === "unauthenticated") {
      syncedUserRef.current = null;
    }
  }, [status, session, cartHydrated, setCartItems]);

  const handleSignOut = async () => {
    syncedUserRef.current = null;
    clearCart();
    await signOut({ callbackUrl: "/" });
  };

  const totalCartCount = cartHydrated
    ? cartItems.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const totalWishlistCount = wishlistHydrated ? wishlistItems.length : 0;
  const userRole = (session?.user as { role?: string } | undefined)?.role;

  const navLinkClass = (href: string) =>
    `transition hover:text-indigo-600 ${
      pathname === href || pathname.startsWith(href + "/")
        ? "font-semibold text-indigo-600"
        : "text-slate-600"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/logo.png"
              alt="ShopSphere Logo"
              width={32}
              height={32}
              className="rounded-lg"
            />
            <span className="text-xl font-bold tracking-tight text-slate-900">
              ShopSphere
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <Link href="/products" className={navLinkClass("/products")}>
              Products
            </Link>
            <Link href="/categories" className={navLinkClass("/categories")}>
              Categories
            </Link>
            <Link href="/about" className={navLinkClass("/about")}>
              About
            </Link>
            <Link href="/contact" className={navLinkClass("/contact")}>
              Contact
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
          >
            <Heart size={20} />
            {totalWishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {totalWishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
          >
            <ShoppingCart size={20} />
            {totalCartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                {totalCartCount}
              </span>
            )}
          </Link>

          {session?.user ? (
            <div className="flex items-center gap-2">
              {userRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 sm:inline-flex"
                >
                  <ShieldCheck size={15} />
                  Admin Panel
                </Link>
              )}
              <Link
                href="/orders"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Package size={15} />
                My Orders
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <User size={15} />
                Login
              </Link>
              <Link
                href="/register"
                className="hidden rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
