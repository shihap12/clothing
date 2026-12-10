import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate, formatMoney } from '@/lib/format';
import { ordersApi } from '@/services/orders.api';
import { ORDER_STATUS_AR, type OrderStatus } from '@/types/order';
import { OrderStatusBadge } from '../components/OrderStatusBadge';

export default function OrderDetailPage() {
  const id = Number(useParams().id);
  const { data: o, isLoading } = useQuery({ queryKey: ['orders', id], queryFn: () => ordersApi.get(id) });
  if (isLoading || !o) return <PageContainer><Skeleton className="h-64" /></PageContainer>;
  return (
    <PageContainer className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold" dir="ltr">{o.orderNumber}</h1>
        <OrderStatusBadge status={o.status} />
      </div>
      <ul className="divide-y divide-sand-200 rounded-2xl bg-white p-4 shadow-card">
        {o.items.map((i) => (
          <li key={i.id} className="flex justify-between py-2 text-sm">
            <span>{i.productName} ({i.color} / {i.size}) × {i.qty}</span>
            <span>{formatMoney(i.lineTotal, o.currency)}</span>
          </li>
        ))}
        <li className="flex justify-between py-2 text-sm"><span>الشحن</span><span>{formatMoney(o.shippingFee, o.currency)}</span></li>
        <li className="flex justify-between py-2 font-extrabold"><span>الإجمالي</span><span>{formatMoney(o.total, o.currency)}</span></li>
      </ul>
      <section className="rounded-2xl bg-white p-4 shadow-card">
        <h2 className="mb-3 font-bold">سجل الحالة</h2>
        <ol className="space-y-2 text-sm">
          {o.history.map((h) => (
            <li key={h.id} className="flex justify-between">
              <span>{ORDER_STATUS_AR[h.status as OrderStatus] ?? h.status}{h.note ? ` — ${h.note}` : ''}</span>
              <span className="text-ink-muted">{formatDate(h.created_at)}</span>
            </li>
          ))}
        </ol>
      </section>
    </PageContainer>
  );
}
