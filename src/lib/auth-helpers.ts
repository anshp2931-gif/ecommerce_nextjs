import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { SessionUser, UserRole } from "@/types";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;

  const user = session.user as {
    id?: string;
    name?: string | null;
    email?: string | null;
    role?: string;
    image?: string | null;
  };

  if (!user.id || !user.email) return null;

  const normalizedRole: UserRole =
    user.role === "ADMIN" || user.role === "admin" ? "ADMIN" : "USER";

  return {
    id: user.id,
    name: user.name ?? "User",
    email: user.email,
    role: normalizedRole,
    image: user.image ?? undefined,
  };
}

export async function requireUser(callbackUrl = "/"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export const requireAuth = requireUser;

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser("/admin");
  return user;
}
