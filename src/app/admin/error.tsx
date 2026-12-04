"use client";

import Button from "@/components/ui/Button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
      <h2 className="text-lg font-bold text-slate-900">Admin Error</h2>
      <p className="mt-1 text-sm text-slate-500">{error.message}</p>
      <Button onClick={reset} className="mt-4">
        Retry
      </Button>
    </div>
  );
}
