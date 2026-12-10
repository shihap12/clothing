import { api, apiRequest } from '@/lib/apiClient';
import type { AdminGarment } from '@/types/garment';

type R = { garment: AdminGarment };

export const garmentsAdminApi = {
  upload: (productId: number, file: File, colorHex: string, colorNameAr?: string) => {
    const form = new FormData();
    form.append('image', file);
    form.append('color_hex', colorHex);
    if (colorNameAr) form.append('color_name_ar', colorNameAr);
    return apiRequest<R>(`/admin/products/${productId}/garments`, { method: 'POST', body: form }).then((r) => r.garment);
  },
  get: (id: number) => api.get<R>(`/admin/garments/${id}`).then((r) => r.garment),
  approve: (id: number) => api.post<R>(`/admin/garments/${id}/approve`).then((r) => r.garment),
  reject: (id: number) => api.post<R>(`/admin/garments/${id}/reject`).then((r) => r.garment),
  remove: (id: number) => api.del(`/admin/garments/${id}`),
};
