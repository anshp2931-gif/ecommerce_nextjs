"use client";

import Button from "@/components/ui/Button";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        Something went wrong loading products
      </h1>
      <p className="mt-2 text-sm text-slate-500">{error.message}</p>
      <Button onClick={reset} className="mt-6">
        Try Again
      </Button>
    </main>
  );
}
