import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { cartApi } from '@/services/cart.api';
import { useGuestCart } from '@/stores/guestCartStore';
import { CART_KEY } from './cartKeys';

/** After login: merges the browser cart into the server cart, then clears it. */
export function useMergeGuestCart() {
  const qc = useQueryClient();
  return useCallback(async () => {
    const { lines, clear } = useGuestCart.getState();
    try {
      const cart = lines.length ? await cartApi.merge(lines) : await cartApi.get();
      qc.setQueryData(CART_KEY, cart);
      clear();
    } catch {
      /* cart merge is best effort; staff/owner accounts can still browse */
    }
  }, [qc]);
}
