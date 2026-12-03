import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OrderItem } from "@/types";

interface CartState {
  items: OrderItem[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  addItem: (item: OrderItem) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string, maxStock?: number) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  updateQuantity: (productId: string, quantity: number, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: OrderItem[]) => void;
}

const isSameItem = (a: OrderItem, productId: string, variant?: string) =>
  a.productId === productId && (a.variant ?? "") === (variant ?? "");

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      _hasHydrated: false,
      setHasHydrated: (val) => set({ _hasHydrated: val }),
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) =>
            isSameItem(i, item.productId, item.variant)
          );
          const maxStock = item.stock ?? existing?.stock ?? 999;
          if (existing) {
            const nextQty = Math.min(maxStock, existing.quantity + item.quantity);
            return {
              items: state.items.map((i) =>
                isSameItem(i, item.productId, item.variant)
                  ? { ...i, quantity: Math.max(1, nextQty), stock: maxStock }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...item, quantity: Math.max(1, Math.min(maxStock, item.quantity)) },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter((i) => !isSameItem(i, productId, variant)),
        })),
      increaseQuantity: (productId, variant, maxStock) =>
        set((state) => ({
          items: state.items.map((i) => {
            if (!isSameItem(i, productId, variant)) return i;
            const cap = maxStock ?? i.stock ?? 999;
            return { ...i, quantity: Math.min(cap, i.quantity + 1) };
          }),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              isSameItem(i, productId, variant)
                ? { ...i, quantity: i.quantity - 1 }
                : i
            )
            .filter((i) => i.quantity >= 1),
        })),
      updateQuantity: (productId, quantity, variant) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !isSameItem(i, productId, variant)
              ),
            };
          }
          return {
            items: state.items.map((i) => {
              if (!isSameItem(i, productId, variant)) return i;
              const cap = i.stock ?? 999;
              return { ...i, quantity: Math.min(cap, Math.max(1, quantity)) };
            }),
          };
        }),
      clearCart: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: "ecommerce-cart-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
