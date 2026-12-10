import { useState } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterIcon } from '@/components/ui/icons';
import { Pagination } from '@/components/ui/Pagination';
import { FittingRoomPanel } from '@/features/tryon/components/FittingRoomPanel';
import { useFittingRoom } from '@/features/tryon/context/FittingRoomContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatNumber } from '@/lib/format';
import { FilterPanel } from '../components/FilterPanel';
import { ProductGrid } from '../components/ProductGrid';
import { SearchBox } from '../components/SearchBox';
import { SortSelect } from '../components/SortSelect';
import { useCatalogFilters } from '../hooks/useCatalogFilters';
import { useProducts } from '../hooks/useCatalogQueries';

export default function CatalogPage() {
  const { filters, update, reset } = useCatalogFilters();
  const { data, isLoading, isError } = useProducts(filters);
  const { isPanelOpen, openPanel } = useFittingRoom();
  const [sheet, setSheet] = useState(false);
  useDocumentTitle(filters.search ? `بحث: ${filters.search}` : 'المتجر');

  return (
    <PageContainer>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">
            {filters.search ? `نتائج البحث عن "${filters.search}"` : 'وصل حديثاً'}
          </h1>
          {data && <span className="text-sm text-neutral-400" aria-live="polite">{formatNumber(data.total)} منتج</span>}
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {!isPanelOpen && (
            <Button variant="secondary" size="sm" onClick={openPanel}>
              فتح غرفة القياس
            </Button>
          )}
          <SearchBox key={filters.search ?? ''} value={filters.search} onSearch={(search) => update({ search })} />
          <Button variant="secondary" size="sm" className="lg:hidden" onClick={() => setSheet(true)}>
            <FilterIcon width={18} height={18} /> الفلاتر
          </Button>
          <SortSelect value={filters.sort} onChange={(sort) => update({ sort })} />
        </div>
      </div>

      <div className={`grid gap-6 ${isPanelOpen ? 'lg:grid-cols-[19rem_14rem_1fr]' : 'lg:grid-cols-[15rem_1fr]'}`}>
        {isPanelOpen && (
          <div className="lg:sticky lg:top-20 lg:self-start">
            <FittingRoomPanel />
          </div>
        )}

        <aside className="hidden rounded-2xl border border-white/10 bg-[#18181b] p-4 lg:block lg:self-start" aria-label="الفلاتر">
          <FilterPanel filters={filters} update={update} reset={reset} />
        </aside>

        <section aria-label="قائمة المنتجات">
          {isError && <EmptyState title="تعذّر تحميل المنتجات" description="تحقّق من الاتصال وحاول مرة أخرى." />}
          {data?.items.length === 0 && <EmptyState title="لا توجد منتجات مطابقة" action={<Button onClick={reset}>مسح الفلاتر</Button>} />}
          <ProductGrid products={data?.items} loading={isLoading} />
          {data && <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={(page) => update({ page })} />}
        </section>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="الفلاتر">
        <FilterPanel filters={filters} update={update} reset={reset} />
        <Button block className="mt-6" onClick={() => setSheet(false)}>
          عرض النتائج
        </Button>
      </BottomSheet>
    </PageContainer>
  );
}
