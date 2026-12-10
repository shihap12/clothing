import { useMemo, useState } from 'react';
import type { ProductDetail } from '@/types/catalog';

/** Color/size selection with the matching variant, effective price and try-on availability. */
export function useVariantSelection(product: ProductDetail | undefined, initialColor?: string | null) {
  const [color, setColor] = useState<string | null>(initialColor ?? null);
  const [size, setSize] = useState<string | null>(null);

  const activeColor = color ?? product?.colors.find((c) => c.hasTryOn)?.colorHex ?? product?.colors[0]?.colorHex ?? null;
  const colorOption = product?.colors.find((c) => c.colorHex === activeColor);
  const variant = useMemo(
    () => product?.variants.find((v) => v.colorHex === activeColor && v.size === size) ?? null,
    [product, activeColor, size],
  );
  const sizesForColor = useMemo(() => product?.variants.filter((v) => v.colorHex === activeColor) ?? [], [product, activeColor]);
  const price = variant?.priceOverride ?? product?.basePrice ?? 0;

  return {
    color: activeColor,
    colorOption,
    size,
    variant,
    sizesForColor,
    price,
    canTryOn: Boolean(colorOption?.hasTryOn),
    selectColor: (hex: string) => {
      setColor(hex);
      setSize(null);
    },
    selectSize: setSize,
  };
}
