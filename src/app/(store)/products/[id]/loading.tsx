export default function ProductDetailLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-4 py-6">
          <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200" />
          <div className="h-9 w-3/4 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-8 w-32 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-24 w-full animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
    </main>
  );
}
