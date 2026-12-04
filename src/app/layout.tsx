import type { Metadata } from "next";
import "./globals.css";
import Navbar, { AuthSessionProvider } from "@/components/store/Navbar";
import Footer from "@/components/store/Footer";

export const metadata: Metadata = {
  title: "ShopSphere — Modern E-Commerce Store",
  description:
    "Full-stack Next.js e-commerce store with MongoDB, NextAuth, and Tailwind CSS.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <AuthSessionProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
