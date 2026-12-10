import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GuestLine } from '@/types/cart';

interface GuestCartState {
  lines: GuestLine[];
  setQty: (variantId: number, qty: number) => void;
  add: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
}

const MAX_QTY = 20;

/** Cart for guests, persisted in the browser and merged into the server cart on login. */
export const useGuestCart = create<GuestCartState>()(
  persist(
    (set) => ({
      lines: [],
      setQty: (variantId, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.variantId !== variantId) : s.lines.map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(qty, MAX_QTY) } : l)),
        })),
      add: (variantId, qty) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === variantId);
          if (existing) return { lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY) } : l)) };
          return { lines: [...s.lines, { variantId, qty: Math.min(qty, MAX_QTY) }] };
        }),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'guest_cart', storage: createJSONStorage(() => localStorage) },
  ),
);
