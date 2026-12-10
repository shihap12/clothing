import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { ProductFilters } from '@/types/catalog';

const num = (v: string | null) => (v === null || v === '' ? undefined : Number(v));

/** Catalog filters stored in the URL (shareable, back-button friendly). */
export function useCatalogFilters() {
  const [params, setParams] = useSearchParams();
  const filters: ProductFilters = useMemo(
    () => ({
      category: params.get('category') ?? undefined,
      size: params.get('size') ?? undefined,
      color: params.get('color') ?? undefined,
      minPrice: num(params.get('minPrice')),
      maxPrice: num(params.get('maxPrice')),
      hasTryOn: params.get('hasTryOn') === 'true' ? true : undefined,
      search: params.get('search') ?? undefined,
      sort: (params.get('sort') as ProductFilters['sort']) ?? 'newest',
      page: num(params.get('page')) ?? 1,
      pageSize: 24,
    }),
    [params],
  );

  const update = useCallback(
    (patch: Partial<ProductFilters>) => {
      const next = new URLSearchParams(params);
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === '' || v === false) next.delete(k);
        else next.set(k, String(v));
      }
      if (!('page' in patch)) next.delete('page');
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);
  return { filters, update, reset };
}
