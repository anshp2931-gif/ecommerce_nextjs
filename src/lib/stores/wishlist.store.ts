import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { IProduct } from "@/types";

interface WishlistState {
  items: IProduct[];
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  toggleItem: (product: IProduct) => void;
  removeItem: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      _hasHydrated: false,
      setHasHydrated: (val) => set({ _hasHydrated: val }),
      toggleItem: (product) =>
        set((state) => {
          const exists = state.items.some((item) => item._id === product._id);
          if (exists) {
            return {
              items: state.items.filter((item) => item._id !== product._id),
            };
          }
          return { items: [...state.items, product] };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item._id !== productId),
        })),
      isWishlisted: (productId) =>
        get().items.some((item) => item._id === productId),
      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "ecommerce-wishlist-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
