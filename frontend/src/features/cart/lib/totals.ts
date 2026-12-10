/** Client-side preview only — the server recomputes everything at checkout. */
export function previewTotals(subtotal: number, shippingFee: number, freeThreshold: number | null) {
  const shipping = subtotal > 0 && (freeThreshold === null || subtotal < freeThreshold) ? shippingFee : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}
