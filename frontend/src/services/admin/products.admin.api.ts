import { api, apiRequest } from '@/lib/apiClient';
import type { AdminProduct, ProductInput, VariantInput } from '@/types/admin';
import type { ProductCard, ProductImage, Variant } from '@/types/catalog';
import type { Paged } from '@/types/common';

export const productsAdminApi = {
  list: (q: Record<string, string | number | undefined>) => api.get<Paged<ProductCard>>('/admin/products', q),
  get: (id: number) => api.get<{ product: AdminProduct }>(`/admin/products/${id}`).then((r) => r.product),
  create: (input: ProductInput) => api.post<{ product: AdminProduct }>('/admin/products', input).then((r) => r.product),
  update: (id: number, input: ProductInput) => api.put<{ product: AdminProduct }>(`/admin/products/${id}`, input).then((r) => r.product),
  remove: (id: number) => api.del(`/admin/products/${id}`),
  publish: (id: number, is_published: boolean) => api.post<{ product: AdminProduct }>(`/admin/products/${id}/publish`, { is_published }).then((r) => r.product),
  addVariant: (id: number, v: VariantInput) => api.post<{ variant: Variant }>(`/admin/products/${id}/variants`, v).then((r) => r.variant),
  updateVariant: (id: number, variantId: number, v: VariantInput) => api.put<{ variant: Variant }>(`/admin/products/${id}/variants/${variantId}`, v).then((r) => r.variant),
  removeVariant: (id: number, variantId: number) => api.del(`/admin/products/${id}/variants/${variantId}`),
  uploadImages: (id: number, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    return apiRequest<{ images: ProductImage[] }>(`/admin/products/${id}/images`, { method: 'POST', body: form }).then((r) => r.images);
  },
  reorderImages: (id: number, order: number[]) => api.put<{ images: ProductImage[] }>(`/admin/products/${id}/images/order`, { order }).then((r) => r.images),
  removeImage: (id: number, imageId: number) => api.del(`/admin/products/${id}/images/${imageId}`),
};
