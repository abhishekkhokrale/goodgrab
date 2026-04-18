import { create } from 'zustand';
import { CartItem, Product } from '@/types';
import { cartApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface CartState {
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  subtotal: 0,
  itemCount: 0,
  isLoading: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const { data } = await cartApi.get();
      set({ items: data.items, subtotal: data.subtotal, itemCount: data.itemCount });
    } catch {
      // Silently fail — user might not be logged in
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    try {
      await cartApi.add(productId, quantity);
      await get().fetchCart();
      toast.success('Added to cart!');
    } catch {
      toast.error('Failed to add to cart');
    }
  },

  updateItem: async (itemId, quantity) => {
    try {
      await cartApi.update(itemId, quantity);
      await get().fetchCart();
    } catch {
      toast.error('Failed to update cart');
    }
  },

  removeItem: async (itemId) => {
    try {
      await cartApi.remove(itemId);
      await get().fetchCart();
      toast.success('Removed from cart');
    } catch {
      toast.error('Failed to remove item');
    }
  },

  clearCart: async () => {
    try {
      await cartApi.clear();
      set({ items: [], subtotal: 0, itemCount: 0 });
    } catch {
      toast.error('Failed to clear cart');
    }
  },
}));
