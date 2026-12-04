import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/admin");

  if (user.role !== "ADMIN") {
    return (
      <main className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <ShieldAlert size={44} className="mx-auto text-rose-600" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            You do not have administrator permissions to view this area.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Store
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-100">
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-slate-900 px-8 text-xs text-slate-300">
          <span className="font-semibold uppercase tracking-wider text-indigo-400">
            Admin Console
          </span>
          <span>Signed in as {user.email}</span>
        </div>
        <main className="flex-1 overflow-y-auto p-8">{children}</main>
      </div>
    </div>
  );
}
