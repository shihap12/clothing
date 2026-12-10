import { api } from '@/lib/apiClient';
import type { Cart, GuestLine } from '@/types/cart';

export const cartApi = {
  get: () => api.get<{ cart: Cart }>('/cart').then((r) => r.cart),
  setItem: (variantId: number, qty: number) => api.put<{ cart: Cart }>('/cart/items', { variantId, qty }).then((r) => r.cart),
  removeItem: (itemId: number) => api.del<{ cart: Cart }>(`/cart/items/${itemId}`).then((r) => r.cart),
  merge: (items: GuestLine[]) => api.post<{ cart: Cart }>('/cart/merge', { items }).then((r) => r.cart),
  quote: (items: GuestLine[]) => api.post<{ cart: Cart }>('/cart/quote', { items }).then((r) => r.cart),
};
