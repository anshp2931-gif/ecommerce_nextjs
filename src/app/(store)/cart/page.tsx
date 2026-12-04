import CartItems from "@/components/cart/CartItems";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-900">Shopping Cart</h1>
      <CartItems />
    </main>
  );
}
