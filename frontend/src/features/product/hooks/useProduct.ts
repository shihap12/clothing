import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/services/catalog.api';

export const productKey = (slug: string) => ['product', slug];

export function useProduct(slug: string) {
  return useQuery({ queryKey: productKey(slug), queryFn: () => catalogApi.product(slug), enabled: Boolean(slug) });
}
