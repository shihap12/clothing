import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { CheckIcon, WhatsappIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSettings } from '@/hooks/useSettings';
import { formatMoney } from '@/lib/format';
import { ordersApi } from '@/services/orders.api';
import { orderWhatsappLink } from '../lib/whatsapp';

export default function OrderConfirmationPage() {
  const id = Number(useParams().id);
  const { data: order, isLoading } = useQuery({ queryKey: ['orders', id], queryFn: () => ordersApi.get(id) });
  const { data: settings } = useSettings();
  useDocumentTitle('تم استلام طلبك');
  if (isLoading || !order) return <PageContainer><Skeleton className="h-64" /></PageContainer>;
  const wa = settings?.payment_methods.whatsapp_order && settings.whatsapp_number ? orderWhatsappLink(settings.whatsapp_number, order) : null;

  return (
    <PageContainer className="max-w-2xl">
      <div className="rounded-2xl bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/10 text-success">
          <CheckIcon width={28} height={28} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">شكراً! تم استلام طلبك</h1>
        <p className="mt-2 text-ink-muted">
          رقم الطلب: <strong dir="ltr">{order.orderNumber}</strong>
        </p>
        <ul className="mt-6 space-y-2 text-start">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between text-sm">
              <span>{i.productName} ({i.color} / {i.size}) × {i.qty}</span>
              <span>{formatMoney(i.lineTotal, order.currency)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-lg font-extrabold">الإجمالي: {formatMoney(order.total, order.currency)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#25D366] px-5 font-bold text-white">
              <WhatsappIcon /> أرسل الطلب عبر واتساب
            </a>
          )}
          <Link to="/account/orders" className="inline-flex h-11 items-center rounded-xl bg-white px-5 font-bold ring-1 ring-sand-300">
            طلباتي
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
