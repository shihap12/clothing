import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartApi } from '@/services/cart.api';
import { useAuthStore } from '@/stores/authStore';
import { useGuestCart } from '@/stores/guestCartStore';
import type { Cart } from '@/types/cart';
import { CART_KEY, GUEST_QUOTE_KEY } from './cartKeys';

const EMPTY: Cart = { items: [], subtotal: 0 };

/**
 * One cart API for the UI: guests use the browser cart (priced by /cart/quote),
 * logged-in users use the server cart.
 */
export function useCart() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const guest = useGuestCart();
  const loggedIn = Boolean(user);

  const server = useQuery({ queryKey: CART_KEY, queryFn: cartApi.get, enabled: loggedIn });
  const quote = useQuery({
    queryKey: GUEST_QUOTE_KEY(guest.lines),
    queryFn: () => (guest.lines.length ? cartApi.quote(guest.lines) : Promise.resolve(EMPTY)),
    enabled: !loggedIn,
    placeholderData: (prev) => prev,
  });

  const setQty = useMutation({
    mutationFn: async ({ variantId, qty }: { variantId: number; qty: number }) => {
      if (!loggedIn) {
        guest.setQty(variantId, qty);
        return null;
      }
      return cartApi.setItem(variantId, qty);
    },
    onSuccess: (cart) => cart && qc.setQueryData(CART_KEY, cart),
  });

  const add = useMutation({
    mutationFn: async ({ variantId, qty }: { variantId: number; qty: number }) => {
      if (!loggedIn) {
        guest.add(variantId, qty);
        return null;
      }
      const current = (qc.getQueryData<Cart>(CART_KEY) ?? EMPTY).items.find((i) => i.variantId === variantId)?.qty ?? 0;
      return cartApi.setItem(variantId, current + qty);
    },
    onSuccess: (cart) => cart && qc.setQueryData(CART_KEY, cart),
  });

  const remove = useMutation({
    mutationFn: async (line: { id: number | null; variantId: number }) => {
      if (!loggedIn || line.id === null) {
        guest.remove(line.variantId);
        return null;
      }
      return cartApi.removeItem(line.id);
    },
    onSuccess: (cart) => cart && qc.setQueryData(CART_KEY, cart),
  });

  const cart = (loggedIn ? server.data : quote.data) ?? EMPTY;
  const count = loggedIn ? cart.items.reduce((s, i) => s + i.qty, 0) : guest.lines.reduce((s, l) => s + l.qty, 0);

  return {
    cart,
    count,
    loading: loggedIn ? server.isLoading : quote.isLoading,
    setQty: setQty.mutateAsync,
    add: add.mutateAsync,
    remove: remove.mutateAsync,
    clearLocal: () => {
      guest.clear();
      qc.invalidateQueries({ queryKey: CART_KEY });
    },
  };
}
