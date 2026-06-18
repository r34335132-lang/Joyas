import { create } from 'zustand';

import type { CartItem, Product } from '@/src/types/database';

interface CartState {
  items: CartItem[];
  discount: number;
  customerName: string;
  add: (product: Product) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  setDiscount: (discount: number) => void;
  setCustomerName: (name: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>((set) => ({
  items: [],
  discount: 0,
  customerName: '',
  add: (product) =>
    set((state) => {
      const current = state.items.find((item) => item.product.id === product.id);
      if (current) {
        if (current.quantity >= product.stock_quantity) return state;
        return {
          items: state.items.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }
      return product.stock_quantity > 0
        ? { items: [...state.items, { product, quantity: 1 }] }
        : state;
    }),
  remove: (productId) =>
    set((state) => ({ items: state.items.filter((item) => item.product.id !== productId) })),
  setQuantity: (productId, quantity) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.product.stock_quantity)) }
          : item,
      ),
    })),
  setDiscount: (discount) => set({ discount: Math.max(0, discount) }),
  setCustomerName: (customerName) => set({ customerName }),
  clear: () => set({ items: [], discount: 0, customerName: '' }),
}));

export const getCartTotals = (items: CartItem[], discount: number) => {
  const subtotal = items.reduce((sum, item) => sum + item.product.sale_price * item.quantity, 0);
  return { subtotal, total: Math.max(0, subtotal - discount) };
};
