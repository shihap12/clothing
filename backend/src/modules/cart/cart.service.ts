import { storage } from '../../adapters/storage/index.js';
import { AppError, notFound } from '../../core/errors.js';
import { cartRepo, type CartLineRow } from './cart.repository.js';
import type { CartLineInput } from './cart.schemas.js';

const MAX_QTY = 20;

export const unitPriceOf = (l: Pick<CartLineRow, 'price_override' | 'base_price'>) =>
  Number(l.price_override ?? l.base_price);

const toLine = (l: CartLineRow) => ({
  id: l.id,
  variantId: l.variant_id,
  qty: l.qty,
  productId: l.product_id,
  slug: l.slug,
  nameAr: l.name_ar,
  colorNameAr: l.color_name_ar,
  colorHex: l.color_hex,
  size: l.size,
  unitPrice: unitPriceOf(l),
  stockQty: l.stock_qty,
  available: Boolean(l.is_active) && Boolean(l.is_published) && l.stock_qty >= l.qty,
  imageUrl: l.cover_path ? storage.publicUrl(l.cover_path) : null,
});

function summarize(lines: ReturnType<typeof toLine>[]) {
  return { items: lines, subtotal: lines.reduce((s, l) => s + l.unitPrice * l.qty, 0) };
}

export const cartService = {
  async get(userId: number) {
    const cartId = await cartRepo.ensureCart(userId);
    return summarize((await cartRepo.lines(cartId)).map(toLine));
  },

  async setItem(userId: number, input: CartLineInput) {
    const [variant] = await cartRepo.variantLines([input.variantId]);
    if (!variant || !variant.is_active || !variant.is_published) throw notFound('المنتج غير متوفر');
    if (input.qty > variant.stock_qty) throw new AppError(409, 'OUT_OF_STOCK', 'الكمية المطلوبة غير متوفرة');
    const cartId = await cartRepo.ensureCart(userId);
    await cartRepo.setQty(cartId, input.variantId, Math.min(input.qty, MAX_QTY));
    return this.get(userId);
  },

  async removeItem(userId: number, itemId: number) {
    const cartId = await cartRepo.ensureCart(userId);
    await cartRepo.removeItem(cartId, itemId);
    return this.get(userId);
  },

  /** Merges a guest (browser) cart into the server cart: quantities are added, capped by stock. */
  async merge(userId: number, items: CartLineInput[]) {
    const cartId = await cartRepo.ensureCart(userId);
    const variants = await cartRepo.variantLines(items.map((i) => i.variantId));
    const byId = new Map(variants.map((v) => [v.variant_id, v]));
    for (const item of items) {
      const v = byId.get(item.variantId);
      if (!v || !v.is_active || !v.is_published || item.qty <= 0) continue;
      const current = await cartRepo.existingQty(cartId, item.variantId);
      await cartRepo.setQty(cartId, item.variantId, Math.min(current + item.qty, v.stock_qty, MAX_QTY));
    }
    return this.get(userId);
  },

  /** Prices a guest cart held in the browser (no persistence). */
  async quote(items: CartLineInput[]) {
    const variants = await cartRepo.variantLines(items.map((i) => i.variantId));
    const byId = new Map(variants.map((v) => [v.variant_id, v]));
    const lines = items
      .filter((i) => byId.has(i.variantId) && i.qty > 0)
      .map((i) => toLine({ ...byId.get(i.variantId)!, id: null, qty: i.qty }));
    return summarize(lines);
  },

  async clear(userId: number) {
    await cartRepo.clear(await cartRepo.ensureCart(userId));
  },
};
