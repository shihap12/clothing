import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@/services/catalog.api';

export function useTryOnAssets(slug: string) {
  return useQuery({ queryKey: ['tryon-assets', slug], queryFn: () => catalogApi.tryOnAssets(slug), enabled: Boolean(slug), staleTime: 5 * 60_000 });
}

/** Other products that can be tried on (for switching without leaving the camera). */
export function useTryOnProducts() {
  return useQuery({
    queryKey: ['products', 'tryon-switcher'],
    queryFn: () => catalogApi.products({ hasTryOn: true, pageSize: 12, sort: 'newest' }),
    staleTime: 5 * 60_000,
  });
}
