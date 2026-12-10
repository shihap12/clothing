import type { OrderRow } from './orders.repository.js';

export const toOrderSummary = (o: OrderRow) => ({
  id: o.id,
  orderNumber: o.order_number,
  status: o.status,
  paymentMethod: o.payment_method,
  paymentStatus: o.payment_status,
  subtotal: Number(o.subtotal),
  shippingFee: Number(o.shipping_fee),
  total: Number(o.total),
  currency: o.currency,
  customerName: o.customer_name,
  customerPhone: o.customer_phone,
  city: o.city,
  address: o.address,
  notes: o.notes,
  createdAt: o.created_at,
});

export const toOrderItem = (i: Record<string, unknown>) => ({
  id: i.id,
  variantId: i.variant_id,
  productId: i.product_id,
  productName: i.product_name_snapshot,
  color: i.color_snapshot,
  size: i.size_snapshot,
  unitPrice: Number(i.unit_price),
  qty: i.qty,
  lineTotal: Number(i.line_total),
});
