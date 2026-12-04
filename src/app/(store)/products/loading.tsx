export default function ProductsLoading() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="h-44 rounded-lg bg-slate-100" />
            <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
            <div className="mt-2 h-4 w-full rounded bg-slate-100" />
            <div className="mt-6 h-10 rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
    </main>
  );
}
