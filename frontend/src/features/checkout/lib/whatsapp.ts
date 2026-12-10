import { formatMoney } from '@/lib/format';
import type { OrderDetail } from '@/types/order';

/** Builds a wa.me link with a prefilled Arabic order summary. */
export function orderWhatsappLink(phone: string, order: OrderDetail): string | null {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const lines = [
    `طلب رقم ${order.orderNumber}`,
    ...order.items.map((i) => `• ${i.productName} (${i.color} / ${i.size}) × ${i.qty}`),
    `الإجمالي: ${formatMoney(order.total, order.currency)}`,
    `الاسم: ${order.customerName}`,
    `العنوان: ${order.city} - ${order.address}`,
  ];
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}
