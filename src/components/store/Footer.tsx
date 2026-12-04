import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/images/logo.png"
                alt="ShopSphere"
                width={28}
                height={28}
                className="rounded-md"
              />
              <span className="text-lg font-bold text-slate-900">
                ShopSphere
              </span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Curated electronics, lifestyle essentials, and everyday gear built
              for modern living.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Shop</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-indigo-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/electronics"
                  className="hover:text-indigo-600"
                >
                  Electronics
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/fashion"
                  className="hover:text-indigo-600"
                >
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-indigo-600">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/orders" className="hover:text-indigo-600">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-indigo-600">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-600">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-indigo-600">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Company</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-indigo-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-indigo-600">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} ShopSphere. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
