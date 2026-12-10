import { api } from '@/lib/apiClient';
import type { Category, ProductCard, ProductDetail, ProductFilters } from '@/types/catalog';
import type { Paged } from '@/types/common';
import type { TryOnAsset } from '@/types/garment';

export const catalogApi = {
  categories: () => api.get<{ items: Category[] }>('/categories').then((r) => r.items),
  products: (f: ProductFilters, signal?: AbortSignal) =>
    api.get<Paged<ProductCard>>('/products', { ...f, hasTryOn: f.hasTryOn === undefined ? undefined : String(f.hasTryOn), featured: f.featured === undefined ? undefined : String(f.featured) }, signal),
  product: (slug: string) => api.get<{ product: ProductDetail }>(`/products/${encodeURIComponent(slug)}`).then((r) => r.product),
  tryOnAssets: async (slug: string, color?: string) => {
    const response = await api.get<{ items: (TryOnAsset & { tryonPrompt?: string | null; tryOnPrompt?: string | null })[] }>(
      `/products/${encodeURIComponent(slug)}/tryon-assets`,
      { color },
    );
    return response.items.map((asset) => ({ ...asset, tryOnPrompt: asset.tryOnPrompt ?? asset.tryonPrompt ?? null }));
  },
};
