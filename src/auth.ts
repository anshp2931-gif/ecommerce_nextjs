import crypto from "crypto";
import bcrypt from "bcryptjs";
import NextAuth, { type NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { connectMongoDB } from "@/lib/mongodb";
import User from "@/models/User";
import type { UserRole } from "@/types";

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, stored?: string): boolean {
  if (!password || !stored) return false;
  if (
    stored.startsWith("$2a$") ||
    stored.startsWith("$2b$") ||
    stored.startsWith("$2y$")
  ) {
    return bcrypt.compareSync(password, stored);
  }
  // Backward compatibility for existing scrypt hashes
  if (stored.includes(":")) {
    const [salt, key] = stored.split(":");
    if (salt && key) {
      try {
        const hash = crypto.scryptSync(password, salt, 64).toString("hex");
        return crypto.timingSafeEqual(
          Buffer.from(key, "hex"),
          Buffer.from(hash, "hex")
        );
      } catch {
        return false;
      }
    }
  }
  return password === stored;
}

function normalizeRole(role?: string): UserRole {
  if (role === "ADMIN" || role === "admin") return "ADMIN";
  return "USER";
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        await connectMongoDB();
        const user = await User.findOne({
          email: credentials.email.toLowerCase().trim(),
        });

        if (!user || !verifyPassword(credentials.password, user.password)) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: normalizeRole(user.role),
          image: user.image,
        };
      },
    }),
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await connectMongoDB();
        const normalizedEmail = user.email.toLowerCase().trim();
        let dbUser = await User.findOne({ email: normalizedEmail });
        if (!dbUser) {
          dbUser = await User.create({
            name: user.name || "Google User",
            email: normalizedEmail,
            role: "USER",
            image: user.image ?? undefined,
          });
        }
        (user as { id: string }).id = dbUser._id.toString();
        (user as { role?: UserRole }).role = normalizeRole(dbUser.role);
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = normalizeRole((user as { role?: string }).role);
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { role?: UserRole }).role = normalizeRole(
          token.role as string | undefined
        );
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "ecommerce_super_secret_nextauth_key_2026",
};

const handler = NextAuth(authOptions);

export const auth = () => getServerSession(authOptions);
export { handler as GET, handler as POST };
