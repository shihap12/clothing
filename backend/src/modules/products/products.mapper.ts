import { storage } from '../../adapters/storage/index.js';
import type { ImageRow, ProductRow, VariantRow } from './products.types.js';

const imgUrl = (p: string | null) => (p ? storage.publicUrl(p) : null);

export const toProductCard = (p: ProductRow & { has_tryon?: number; cover_path?: string | null }) => ({
  id: p.id,
  slug: p.slug,
  nameAr: p.name_ar,
  basePrice: Number(p.base_price),
  compareAtPrice: p.compare_at_price === null ? null : Number(p.compare_at_price),
  garmentType: p.garment_type,
  isPublished: Boolean(p.is_published),
  isFeatured: Boolean(p.is_featured),
  hasTryOn: Boolean(p.has_tryon),
  coverUrl: imgUrl(p.cover_path ?? null),
  createdAt: p.created_at,
});

export const toVariant = (v: VariantRow) => ({
  id: v.id,
  colorNameAr: v.color_name_ar,
  colorHex: v.color_hex,
  size: v.size,
  sku: v.sku,
  priceOverride: v.price_override === null ? null : Number(v.price_override),
  stockQty: v.stock_qty,
  fitScale: v.fit_scale === null ? null : Number(v.fit_scale),
  garmentAssetId: v.garment_asset_id,
  isActive: Boolean(v.is_active),
});

export const toImage = (i: ImageRow) => ({ id: i.id, url: imgUrl(i.path), altAr: i.alt_ar, sortOrder: i.sort_order });

/** Groups variants by color and flags colors that have an approved try-on asset. */
export function colorsOf(variants: VariantRow[], approvedColors: Set<string>) {
  const map = new Map<string, { colorHex: string; colorNameAr: string; hasTryOn: boolean; sizes: string[] }>();
  for (const v of variants) {
    const entry = map.get(v.color_hex) ?? {
      colorHex: v.color_hex,
      colorNameAr: v.color_name_ar,
      hasTryOn: approvedColors.has(v.color_hex),
      sizes: [],
    };
    entry.sizes.push(v.size);
    map.set(v.color_hex, entry);
  }
  return [...map.values()];
}
