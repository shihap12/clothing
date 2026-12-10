import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { OrderStatusBadge } from '@/features/account/components/OrderStatusBadge';
import { useDebounced } from '@/hooks/useDebounced';
import { formatDate, formatMoney } from '@/lib/format';
import { ordersAdminApi } from '@/services/admin/misc.admin.api';
import { ORDER_STATUS_AR, type OrderStatus } from '@/types/order';

export default function OrdersPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const params = { page, pageSize: 20, status: status || undefined, from: from || undefined, to: to ? `${to}T23:59:59` : undefined, search: q || undefined };
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'orders', params], queryFn: () => ordersAdminApi.list(params), placeholderData: keepPreviousData });

  return (
    <>
      <PageHeader title="الطلبات" />
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <Input placeholder="بحث برقم الطلب أو الهاتف" aria-label="بحث" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <Select aria-label="الحالة" value={status} onChange={(e) => { setStatus(e.target.value as OrderStatus | ''); setPage(1); }}>
          <option value="">كل الحالات</option>
          {Object.entries(ORDER_STATUS_AR).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </Select>
        <Input type="date" aria-label="من تاريخ" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input type="date" aria-label="إلى تاريخ" value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <DataTable
        loading={isLoading}
        rows={data?.items}
        rowKey={(o) => o.id}
        onRowClick={(o) => navigate(`/admin/orders/${o.id}`)}
        columns={[
          { key: 'num', header: 'رقم الطلب', render: (o) => <span dir="ltr" className="font-bold">{o.orderNumber}</span> },
          { key: 'date', header: 'التاريخ', render: (o) => formatDate(o.createdAt) },
          { key: 'cust', header: 'العميل', render: (o) => <>{o.customerName}<br /><span dir="ltr" className="text-xs text-ink-muted">{o.customerPhone}</span></> },
          { key: 'total', header: 'الإجمالي', render: (o) => formatMoney(o.total, o.currency) },
          { key: 'pay', header: 'الدفع', render: (o) => (o.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع') },
          { key: 'status', header: 'الحالة', render: (o) => <OrderStatusBadge status={o.status} /> },
        ]}
      />
      {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
    </>
  );
}
