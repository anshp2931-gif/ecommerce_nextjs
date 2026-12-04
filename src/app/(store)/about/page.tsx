export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">About ShopSphere</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        ShopSphere is a modern full-stack e-commerce platform built with Next.js
        App Router, MongoDB, NextAuth, and Tailwind CSS. Our mission is to
        deliver thoughtfully designed electronics and everyday essentials with
        transparent pricing and dependable customer service.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-2xl font-bold text-indigo-600">10k+</p>
          <p className="mt-1 text-sm text-slate-600">Happy Customers</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-2xl font-bold text-indigo-600">500+</p>
          <p className="mt-1 text-sm text-slate-600">Curated Products</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-2xl font-bold text-indigo-600">24/7</p>
          <p className="mt-1 text-sm text-slate-600">Customer Support</p>
        </div>
      </div>
    </main>
  );
}
