import { useQuery, useQueryClient } from '@tanstack/react-query';
import { productsAdminApi } from '@/services/admin/products.admin.api';
import type { AdminProduct } from '@/types/admin';

export const adminProductKey = (id: number) => ['admin', 'product', id];

/** Product with variants, images and moderated garment references. */
export function useAdminProduct(id: number | null) {
  return useQuery({
    queryKey: adminProductKey(id ?? 0),
    queryFn: () => productsAdminApi.get(id!),
    enabled: Boolean(id),
  });
}

export function useSetAdminProduct(id: number) {
  const qc = useQueryClient();
  return (p: AdminProduct) => qc.setQueryData(adminProductKey(id), p);
}
