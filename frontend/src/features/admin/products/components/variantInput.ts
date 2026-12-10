import type { VariantInput } from '@/types/admin';
import type { Variant } from '@/types/catalog';

export const emptyVariant = (): VariantInput => ({ color_name_ar: '', color_hex: '#222222', size: '', sku: '', price_override: null, stock_qty: 0, fit_scale: null, is_active: true });

export const toInput = (v: Variant): VariantInput => ({
  color_name_ar: v.colorNameAr,
  color_hex: v.colorHex,
  size: v.size,
  sku: v.sku,
  price_override: v.priceOverride,
  stock_qty: v.stockQty,
  fit_scale: v.fitScale,
  is_active: v.isActive,
});
