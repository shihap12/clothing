import { useRef } from 'react';
import { useRevealOnScroll } from '@/animations/useRevealOnScroll';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ProductCard as Card } from '@/types/catalog';
import { ProductCard } from './ProductCard';

export function ProductGrid({ products, loading }: { products?: Card[]; loading?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealOnScroll(ref, '.reveal-item', [products]);
  return (
    <div ref={ref} className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {loading &&
        Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="aspect-[4/5]" />
            <Skeleton className="mt-3 h-4 w-3/4" />
          </div>
        ))}
      {products?.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
