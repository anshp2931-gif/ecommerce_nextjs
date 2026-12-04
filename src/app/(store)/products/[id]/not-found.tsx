import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Product Not Found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The product you are looking for does not exist or has been removed.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Browse Products
      </Link>
    </main>
  );
}
