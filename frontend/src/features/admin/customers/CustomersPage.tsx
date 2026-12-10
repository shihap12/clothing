import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { useDebounced } from '@/hooks/useDebounced';
import { useSettings } from '@/hooks/useSettings';
import { formatDay, formatMoney } from '@/lib/format';
import { customersAdminApi } from '@/services/admin/misc.admin.api';
import { CustomerOrders } from './CustomerOrders';

/** Customers list (owner and staff, read-only). */
export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<{ id: number; name: string } | null>(null);
  const q = useDebounced(search);
  const { data: settings } = useSettings();
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'customers', q, page],
    queryFn: () => customersAdminApi.list({ page, pageSize: 20, search: q || undefined }),
    placeholderData: keepPreviousData,
  });
  return (
    <>
      <PageHeader title="العملاء" />
      <Input className="mb-4 max-w-sm" placeholder="بحث بالاسم أو البريد أو الهاتف" aria-label="بحث" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      <DataTable
        loading={isLoading}
        rows={data?.items}
        rowKey={(c) => c.id}
        onRowClick={(c) => setSelected({ id: c.id, name: c.name })}
        columns={[
          { key: 'name', header: 'الاسم', render: (c) => <span className="font-bold">{c.name}</span> },
          { key: 'email', header: 'البريد', render: (c) => <span dir="ltr">{c.email}</span> },
          { key: 'phone', header: 'الهاتف', render: (c) => <span dir="ltr">{c.phone ?? '-'}</span> },
          { key: 'orders', header: 'الطلبات', render: (c) => c.orders_count },
          { key: 'spent', header: 'المشتريات', render: (c) => formatMoney(c.total_spent, settings?.currency) },
          { key: 'since', header: 'منذ', render: (c) => formatDay(c.created_at) },
        ]}
      />
      {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name ?? ''}>
        {selected && <CustomerOrders id={selected.id} />}
      </Modal>
    </>
  );
}
