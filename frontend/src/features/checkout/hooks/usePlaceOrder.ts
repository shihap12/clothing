import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '@/services/orders.api';
import type { CheckoutInput } from '@/types/order';
import { CART_KEY } from '@/features/cart/hooks/cartKeys';

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CheckoutInput) => ordersApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CART_KEY });
      qc.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
