import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSettings } from '@/hooks/useSettings';
import { formatMoney, formatNumber } from '@/lib/format';
import { statsAdminApi } from '@/services/admin/misc.admin.api';
import type { GarmentStatus } from '@/types/garment';
import { GarmentStatusBadge } from '../shared/GarmentStatusBadge';
import { StatCard } from '../shared/StatCard';

const usd = (n: number) => `$${n.toFixed(2)}`;

export default function DashboardPage() {
  const { data: s, isLoading } = useQuery({ queryKey: ['admin', 'stats'], queryFn: statsAdminApi.dashboard, refetchInterval: 30_000 });
  const { data: settings } = useSettings();
  const cur = settings?.currency ?? 'ILS';
  if (isLoading || !s) return <Skeleton className="h-64" />;
  return (
    <>
      <PageHeader title="نظرة عامة" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="طلبات اليوم" value={formatNumber(s.orders.today)} hint={`الإجمالي ${formatNumber(s.orders.total)}`} />
        <StatCard label="إيراد اليوم" value={formatMoney(s.orders.revenueToday, cur)} hint={`الإجمالي ${formatMoney(s.orders.revenueTotal, cur)}`} />
        <StatCard label="صور واقعية اليوم" value={formatNumber(s.ai.today.success)} hint={`تكلفة تقديرية ${usd(s.ai.today.cost)}`} />
        <StatCard
          label="صور واقعية هذا الشهر"
          value={formatNumber(s.ai.month.success)}
          hint={`تكلفة تقديرية ${usd(s.ai.month.cost)} · فشل ${formatNumber(s.ai.month.failed)}`}
        />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-card" aria-labelledby="low-stock">
          <h2 id="low-stock" className="mb-3 font-extrabold">
            تنبيهات المخزون المنخفض
          </h2>
          {s.lowStock.length === 0 ? (
            <p className="text-sm text-ink-muted">لا توجد تنبيهات</p>
          ) : (
            <ul className="divide-y divide-sand-200 text-sm">
              {s.lowStock.map((v) => (
                <li key={v.id} className="flex justify-between py-2">
                  <Link to={`/admin/products/${v.product_id}`} className="hover:text-accent">
                    {v.name_ar} · {v.color_name_ar} · {v.size}
                  </Link>
                  <span className={v.stock_qty === 0 ? 'font-bold text-danger' : 'text-warning'}>{v.stock_qty}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-card" aria-labelledby="pending-garments">
          <h2 id="pending-garments" className="mb-3 font-extrabold">
            قطع بانتظار المراجعة
          </h2>
          {s.pendingGarments.length === 0 ? (
            <p className="text-sm text-ink-muted">لا توجد قطع معلّقة</p>
          ) : (
            <ul className="divide-y divide-sand-200 text-sm">
              {s.pendingGarments.map((g) => (
                <li key={g.id} className="flex items-center justify-between py-2">
                  <Link to={`/admin/products/${g.product_id}`} className="flex items-center gap-2 hover:text-accent">
                    <span className="h-4 w-4 rounded-full ring-1 ring-sand-300" style={{ backgroundColor: g.color_hex }} />
                    {g.name_ar} · {g.color_name_ar}
                  </Link>
                  <GarmentStatusBadge status={g.status as GarmentStatus} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
