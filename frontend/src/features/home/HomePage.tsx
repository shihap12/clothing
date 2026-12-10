import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { FittingRoomPanel } from '@/features/tryon/components/FittingRoomPanel';
import { useFittingRoom } from '@/features/tryon/context/FittingRoomContext';
import { useProducts } from '@/features/catalog/hooks/useCatalogQueries';
import { ProductGrid } from '@/features/catalog/components/ProductGrid';
import { FilterPanel } from '@/features/catalog/components/FilterPanel';
import { useCatalogFilters } from '@/features/catalog/hooks/useCatalogFilters';
import { Hero } from './components/Hero';

export default function HomePage() {
  useDocumentTitle(undefined, 'متجر ملابس مع غرفة قياس افتراضية بالذكاء الاصطناعي');
  const { filters, update, reset } = useCatalogFilters();
  const { data, isLoading } = useProducts(filters);
  const { isPanelOpen, openPanel } = useFittingRoom();

  return (
    <>
      <Hero />
      <section className="container py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white">وصل حديثاً</h2>
            {data && <p className="text-sm text-neutral-400">{data.total} منتج</p>}
          </div>
          {!isPanelOpen && (
            <button
              type="button"
              onClick={openPanel}
              className="rounded-xl border border-white/15 bg-[#1a1a1d] px-4 py-2 text-xs font-bold text-white hover:border-[#e87a3d]"
            >
              فتح غرفة القياس
            </button>
          )}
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

          <div>
            <ProductGrid products={data?.items} loading={isLoading} />
          </div>
        </div>
      </section>
    </>
  );
}
