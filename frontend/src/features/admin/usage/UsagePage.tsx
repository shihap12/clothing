import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatDay, formatNumber } from '@/lib/format';
import { statsAdminApi } from '@/services/admin/misc.admin.api';
import { StatCard } from '../shared/StatCard';

const usd = (n: number) => `$${Number(n).toFixed(2)}`;
const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

/** AI realistic-image usage: counts per day / product, success vs failure, estimated cost. */
export default function UsagePage() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(daysAgo(0));
  const { data, isLoading } = useQuery({ queryKey: ['admin', 'usage', from, to], queryFn: () => statsAdminApi.usage(from, `${to}T23:59:59`) });
  return (
    <>
      <PageHeader title="استخدام تجربة الصور (OpenAI)" subtitle="التكلفة محسوبة من بيانات استخدام الرموز التي يعيدها المزوّد" />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="text-sm">من <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="text-sm">إلى <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {data && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="صور ناجحة" value={formatNumber(data.totals.success)} />
          <StatCard label="محاولات فاشلة" value={formatNumber(data.totals.failed)} hint="المحاولات الفاشلة لا تُحتسب تكلفتها عادةً" />
          <StatCard label="التكلفة التقديرية" value={usd(data.totals.cost)} />
        </div>
      )}
      <h2 className="mb-2 font-extrabold">حسب اليوم</h2>
      <DataTable
        loading={isLoading}
        rows={data?.perDay}
        rowKey={(r) => r.day}
        columns={[
          { key: 'day', header: 'اليوم', render: (r) => formatDay(r.day) },
          { key: 's', header: 'ناجحة', render: (r) => r.success },
          { key: 'f', header: 'فاشلة', render: (r) => r.failed },
          { key: 'ms', header: 'متوسط المدة', render: (r) => `${(r.avg_ms / 1000).toFixed(1)} ث` },
          { key: 'c', header: 'التكلفة', render: (r) => usd(r.cost) },
        ]}
      />
      <h2 className="mb-2 mt-6 font-extrabold">حسب المنتج</h2>
      <DataTable
        loading={isLoading}
        rows={data?.perProduct}
        rowKey={(r) => String(r.product_id)}
        columns={[
          { key: 'p', header: 'المنتج', render: (r) => r.name_ar ?? 'محذوف' },
          { key: 's', header: 'ناجحة', render: (r) => r.success },
          { key: 'f', header: 'فاشلة', render: (r) => r.failed },
          { key: 'c', header: 'التكلفة', render: (r) => usd(r.cost) },
        ]}
      />
    </>
  );
}
