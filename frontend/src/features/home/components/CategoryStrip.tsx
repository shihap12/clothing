import { Link } from 'react-router';
import { useCategories } from '@/features/catalog/hooks/useCatalogQueries';

export function CategoryStrip() {
  const { data } = useCategories();
  if (!data?.length) return null;
  return (
    <section aria-labelledby="cats" className="container py-10">
      <h2 id="cats" className="mb-4 text-2xl font-extrabold">
        التصنيفات
      </h2>
      <div className="no-scrollbar flex gap-3 overflow-x-auto">
        {data.map((c) => (
          <Link key={c.id} to={`/shop?category=${c.slug}`} className="shrink-0 rounded-2xl bg-white px-6 py-5 text-lg font-bold shadow-card hover:ring-2 hover:ring-accent">
            {c.nameAr}
          </Link>
        ))}
      </div>
    </section>
  );
}
