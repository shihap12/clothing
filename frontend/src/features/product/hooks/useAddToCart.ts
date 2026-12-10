import { useState } from 'react';
import { useCart } from '@/features/cart/hooks/useCart';
import { errorMessage } from '@/lib/apiError';
import { toast } from '@/stores/toastStore';
import type { Variant } from '@/types/catalog';

export function useAddToCart() {
  const { add } = useCart();
  const [pending, setPending] = useState(false);
  const addVariant = async (variant: Variant | null, qty = 1) => {
    if (!variant) {
      toast.info('اختر المقاس أولاً');
      return false;
    }
    setPending(true);
    try {
      await add({ variantId: variant.id, qty });
      toast.success('تمت الإضافة إلى السلة');
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setPending(false);
    }
  };
  return { addVariant, pending };
}
