import { Link } from 'react-router';
import { ProductGrid } from '@/features/catalog/components/ProductGrid';
import { useProducts } from '@/features/catalog/hooks/useCatalogQueries';
import type { ProductFilters } from '@/types/catalog';

export function ProductSection({ title, filters, moreLink }: { title: string; filters: ProductFilters; moreLink: string }) {
  const { data, isLoading } = useProducts({ pageSize: 8, ...filters });
  if (!isLoading && !data?.items.length) return null;
  return (
    <section className="container py-10" aria-label={title}>
      <div className="mb-5 flex items-end justify-between">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <Link to={moreLink} className="text-sm font-bold text-accent hover:underline">
          عرض الكل
        </Link>
      </div>
      <ProductGrid products={data?.items} loading={isLoading} />
    </section>
  );
}
