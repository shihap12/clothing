import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, formatMoney } from '@/lib/format';
import { ordersApi } from '@/services/orders.api';
import { OrderStatusBadge } from '../components/OrderStatusBadge';

export default function OrdersHistoryPage() {
  const { data, isLoading } = useQuery({ queryKey: ['orders', 'mine'], queryFn: ordersApi.mine });
  useDocumentTitle('طلباتي');
  return (
    <PageContainer className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-extrabold">طلباتي</h1>
      {isLoading && <Skeleton className="h-40" />}
      {data?.length === 0 && <EmptyState title="لا توجد طلبات بعد" action={<Link to="/shop" className="font-bold text-accent">تسوّق الآن</Link>} />}
      <ul className="space-y-3">
        {data?.map((o) => (
          <li key={o.id}>
            <Link to={`/account/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4 shadow-card hover:ring-2 hover:ring-accent">
              <div>
                <p className="font-bold" dir="ltr">{o.orderNumber}</p>
                <p className="text-sm text-ink-muted">{formatDate(o.createdAt)}</p>
              </div>
              <OrderStatusBadge status={o.status} />
              <span className="font-extrabold">{formatMoney(o.total, o.currency)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageContainer>
  );
}
