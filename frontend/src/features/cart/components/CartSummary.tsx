import type { ReactNode } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { formatMoney } from '@/lib/format';
import { previewTotals } from '../lib/totals';
import { SummaryRow } from './SummaryRow';

export function CartSummary({ subtotal, children }: { subtotal: number; children?: ReactNode }) {
  const { data: s } = useSettings();
  const currency = s?.currency ?? 'ILS';
  const t = previewTotals(subtotal, s?.shipping_fee ?? 0, s?.free_shipping_threshold ?? null);
  return (
    <aside className="space-y-3 rounded-2xl bg-white p-5 shadow-card" aria-label="ملخص الطلب">
      <SummaryRow label="المجموع الفرعي" value={formatMoney(t.subtotal, currency)} />
      <SummaryRow label="الشحن" value={t.shipping === 0 ? 'مجاني' : formatMoney(t.shipping, currency)} />
      {s?.free_shipping_threshold && t.shipping > 0 && (
        <p className="text-xs text-ink-muted">شحن مجاني للطلبات فوق {formatMoney(s.free_shipping_threshold, currency)}</p>
      )}
      <hr className="border-sand-200" />
      <SummaryRow label="الإجمالي" value={formatMoney(t.total, currency)} strong />
      {children}
    </aside>
  );
}
