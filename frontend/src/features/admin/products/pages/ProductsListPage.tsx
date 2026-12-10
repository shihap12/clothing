import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Price } from '@/components/ui/Price';
import { Select } from '@/components/ui/Select';
import { useCategories } from '@/features/catalog/hooks/useCatalogQueries';
import { useDebounced } from '@/hooks/useDebounced';
import { productsAdminApi } from '@/services/admin/products.admin.api';

export default function ProductsListPage() {
  const navigate = useNavigate();
  const { data: categories } = useCategories();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const params = { page, pageSize: 20, search: q || undefined, status: status || undefined, category: category || undefined };
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'products', params], queryFn: () => productsAdminApi.list(params), placeholderData: keepPreviousData });

  return (
    <>
      <PageHeader
        title="المنتجات"
        actions={<Link to="/admin/products/new" className="inline-flex h-11 items-center rounded-xl bg-ink px-5 font-bold text-white">إضافة منتج</Link>}
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input placeholder="بحث بالاسم" aria-label="بحث" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <Select aria-label="الحالة" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">كل الحالات</option>
          <option value="published">منشور</option>
          <option value="draft">مسودة</option>
          <option value="tryon_ready">جاهز للتجربة</option>
        </Select>
        <Select aria-label="التصنيف" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">كل التصنيفات</option>
          {categories?.map((c) => <option key={c.id} value={c.slug}>{c.nameAr}</option>)}
        </Select>
      </div>
      <DataTable
        loading={isLoading}
        rows={data?.items}
        rowKey={(p) => p.id}
        onRowClick={(p) => navigate(`/admin/products/${p.id}`)}
        columns={[
          {
            key: 'img',
            header: '',
            className: 'w-16',
            render: (p) => <div className="h-14 w-11 overflow-hidden rounded-lg bg-sand-100">{p.coverUrl && <img src={p.coverUrl} alt="" className="h-full w-full object-cover" loading="lazy" />}</div>,
          },
          { key: 'name', header: 'المنتج', render: (p) => <span className="font-bold">{p.nameAr}</span> },
          { key: 'price', header: 'السعر', render: (p) => <Price value={p.basePrice} compareAt={p.compareAtPrice} /> },
          {
            key: 'status',
            header: 'الحالة',
            render: (p) => (
              <div className="flex flex-wrap gap-1">
                <Badge tone={p.isPublished ? 'success' : 'neutral'}>{p.isPublished ? 'منشور' : 'مسودة'}</Badge>
                {p.hasTryOn && <Badge tone="accent">جاهز للتجربة</Badge>}
                {p.isFeatured && <Badge tone="info">مميز</Badge>}
              </div>
            ),
          },
        ]}
      />
      {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />}
    </>
  );
}
