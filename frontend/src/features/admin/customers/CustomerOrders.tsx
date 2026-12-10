import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { OrderStatusBadge } from '@/features/account/components/OrderStatusBadge';
import { formatMoney } from '@/lib/format';
import { customersAdminApi } from '@/services/admin/misc.admin.api';

export function CustomerOrders({ id }: { id: number }) {
  const { data } = useQuery({ queryKey: ['admin', 'customer', id], queryFn: () => customersAdminApi.get(id) });
  if (!data) return null;
  return (
    <div className="space-y-3 text-sm">
      <p>{data.customer.email} · <span dir="ltr">{data.customer.phone ?? '-'}</span></p>
      <ul className="divide-y divide-sand-200">
        {data.orders.map((o) => (
          <li key={o.id} className="flex items-center justify-between py-2">
            <Link to={`/admin/orders/${o.id}`} dir="ltr" className="font-bold hover:text-accent">{o.orderNumber}</Link>
            <OrderStatusBadge status={o.status} />
            <span>{formatMoney(o.total, o.currency)}</span>
          </li>
        ))}
        {data.orders.length === 0 && <li className="py-2 text-ink-muted">لا توجد طلبات</li>}
      </ul>
    </div>
  );
}
