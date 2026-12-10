import { useMemo, useState } from 'react';
import type { ProductDetail } from '@/types/catalog';
import type { TryOnAsset } from '@/types/garment';

/** Selected color/size inside the try-on view and its approved reference photo. */
export function useTryOnSelection(product: ProductDetail | undefined, assets: TryOnAsset[] | undefined, initialColor: string | null, initialSize: string | null) {
  const [picked, setColor] = useState<string | null>(initialColor);
  const [size, setSize] = useState<string | null>(initialSize);
  const color = assets?.some((asset) => asset.colorHex === picked) ? picked : (assets?.[0]?.colorHex ?? picked);

  const asset = useMemo(() => assets?.find((a) => a.colorHex === color) ?? null, [assets, color]);
  const sizes = useMemo(() => product?.variants.filter((v) => v.colorHex === color) ?? [], [product, color]);
  const variant = sizes.find((v) => v.size === size) ?? null;

  return { color, setColor, size, setSize, asset, sizes, variant };
}
