import Link from "next/link";
import { redirect } from "next/navigation";
import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/User";
import { hashPassword } from "@/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import { registerSchema } from "@/lib/validations/auth.schema";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const existingSession = await getCurrentUser();
  if (existingSession) {
    redirect("/");
  }

  const { error } = await searchParams;

  async function registerAction(formData: FormData) {
    "use server";
    const raw = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      confirmPassword: String(formData.get("confirmPassword") || ""),
    };

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .join(", ");
      redirect(`/register?error=${encodeURIComponent(msg || "Invalid input")}`);
    }

    await connectMongoDB();
    const existing = await User.findOne({
      email: parsed.data.email.toLowerCase().trim(),
    });
    if (existing) {
      redirect(
        `/register?error=${encodeURIComponent("Email is already registered")}`
      );
    }

    await User.create({
      name: parsed.data.name.trim(),
      email: parsed.data.email.toLowerCase().trim(),
      password: hashPassword(parsed.data.password),
      role: "USER",
    });

    redirect("/login");
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Join ShopSphere to track orders and save your wishlist.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600"
          >
            {error}
          </div>
        )}

        <form action={registerAction} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              name="name"
              required
              placeholder="John Doe"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              name="confirmPassword"
              required
              minLength={6}
              placeholder="Repeat password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
