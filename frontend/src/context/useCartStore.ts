import { create } from 'zustand';
import api from '../services/api';

export interface CartItem {
  id: number;
  user_id: number;
  work_id: number;
  quantity: number;
  created_at: string;
  work: {
    id: number;
    title: string;
    price: number;
    images: string[];
    stock: number;
    materials?: string;
    dimensions?: string;
  };
}

interface CartState {
  items: CartItem[];
  itemCount: number;
  totalPrice: number;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (workId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  itemCount: 0,
  totalPrice: 0,
  loading: false,

  fetchCart: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/cart/');
      const items = response.data;
      const itemCount = items.reduce(
        (acc: number, item: CartItem) => acc + item.quantity,
        0
      );
      const totalPrice = items.reduce(
        (acc: number, item: CartItem) => acc + item.work.price * item.quantity,
        0
      );
      set({ items, itemCount, totalPrice, loading: false });
    } catch (error) {
      set({ items: [], itemCount: 0, totalPrice: 0, loading: false });
    }
  },

  addToCart: async (workId, quantity = 1) => {
    try {
      await api.post('/cart/', { work_id: workId, quantity });
      await get().fetchCart();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  updateQuantity: async (itemId, quantity) => {
    try {
      await api.put(`/cart/${itemId}`, { quantity });
      await get().fetchCart();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  removeFromCart: async (itemId) => {
    try {
      await api.delete(`/cart/${itemId}`);
      await get().fetchCart();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  clearCart: async () => {
    try {
      await api.delete('/cart/');
      set({ items: [], itemCount: 0, totalPrice: 0 });
    } catch (error) {
      console.error(error);
      throw error;
    }
  },
}));
