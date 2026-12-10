import { useQuery } from '@tanstack/react-query';
import { tryonApi } from '@/services/tryon.api';

export function useTryOnStatus() {
  return useQuery({
    queryKey: ['tryon', 'status'],
    queryFn: tryonApi.status,
    staleTime: 30_000,
    retry: 1,
  });
}
