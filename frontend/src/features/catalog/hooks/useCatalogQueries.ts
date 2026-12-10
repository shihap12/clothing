import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/services/catalog.api';
import type { ProductFilters } from '@/types/catalog';

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories, staleTime: 10 * 60_000 });
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: ({ signal }) => catalogApi.products(filters, signal),
    placeholderData: keepPreviousData,
  });
}
