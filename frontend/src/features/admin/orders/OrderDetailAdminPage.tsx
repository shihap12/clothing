import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { WhatsappIcon } from '@/components/ui/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { OrderStatusBadge } from '@/features/account/components/OrderStatusBadge';
import { formatDate, formatMoney } from '@/lib/format';
import { ordersAdminApi } from '@/services/admin/misc.admin.api';
import { ORDER_STATUS_AR, type OrderStatus } from '@/types/order';
import { useMutationToast } from '../shared/useMutationToast';
import { OrderStatusActions } from './OrderStatusActions';
import { customerWhatsappLink } from './orderWorkflow';

export default function OrderDetailAdminPage() {
  const id = Number(useParams().id);
  const qc = useQueryClient();
  const key = ['admin', 'order', id];
  const { data: o, isLoading } = useQuery({ queryKey: key, queryFn: () => ordersAdminApi.get(id) });
  const opts = { success: 'تم التحديث', invalidate: [['admin', 'orders'], ['admin', 'stats']] };
  const status = useMutationToast((a: { s: OrderStatus; note?: string }) => ordersAdminApi.setStatus(id, a.s, a.note), opts);
  const paid = useMutationToast((p: boolean) => ordersAdminApi.setPaid(id, p), opts);
  const update = (order: Awaited<ReturnType<typeof ordersAdminApi.get>>) => qc.setQueryData(key, order);

  if (isLoading || !o) return <Skeleton className="h-64" />;
  return (
    <div className="space-y-6 print:space-y-3">
      <PageHeader
        title={`طلب ${o.orderNumber}`}
        subtitle={formatDate(o.createdAt)}
        actions={
          <>
            <a href={customerWhatsappLink(o.customerPhone, o.orderNumber)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 font-bold text-white print:hidden">
              <WhatsappIcon width={18} height={18} /> واتساب العميل
            </a>
            <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
              طباعة
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-2xl bg-white p-5 shadow-card">
          <h2 className="mb-3 font-extrabold">المنتجات</h2>
          <ul className="divide-y divide-sand-200 text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between py-2">
                <span>{i.productName} ({i.color} / {i.size}) × {i.qty}</span>
                <span>{formatMoney(i.lineTotal, o.currency)}</span>
              </li>
            ))}
            <li className="flex justify-between py-2"><span>الشحن</span><span>{formatMoney(o.shippingFee, o.currency)}</span></li>
            <li className="flex justify-between py-2 font-extrabold"><span>الإجمالي</span><span>{formatMoney(o.total, o.currency)}</span></li>
          </ul>
        </section>
        <section className="space-y-2 rounded-2xl bg-white p-5 text-sm shadow-card">
          <h2 className="mb-1 font-extrabold">العميل</h2>
          <p>{o.customerName}</p>
          <p dir="ltr" className="text-end">{o.customerPhone}</p>
          <p>{o.city} — {o.address}</p>
          {o.notes && <p className="text-ink-muted">ملاحظات: {o.notes}</p>}
          <p>الدفع: {o.paymentMethod === 'cod' ? 'عند الاستلام' : 'إلكتروني'} · {o.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</p>
          <OrderStatusBadge status={o.status} />
        </section>
      </div>
      <section className="rounded-2xl bg-white p-5 shadow-card print:hidden">
        <h2 className="mb-3 font-extrabold">تغيير الحالة</h2>
        <OrderStatusActions
          order={o}
          busy={status.isPending || paid.isPending}
          onStatus={(s, note) => status.mutate({ s, note }, { onSuccess: update })}
          onPaid={(p) => paid.mutate(p, { onSuccess: update })}
        />
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="mb-3 font-extrabold">سجل الحالة</h2>
        <ol className="space-y-2 text-sm">
          {o.history.map((h) => (
            <li key={h.id} className="flex flex-wrap justify-between gap-2">
              <span>
                {ORDER_STATUS_AR[h.status as OrderStatus] ?? h.status}
                {h.note ? ` — ${h.note}` : ''}
                {h.changed_by_name ? ` (${h.changed_by_name})` : ''}
              </span>
              <span className="text-ink-muted">{formatDate(h.created_at)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
