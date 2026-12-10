import { api } from '@/lib/apiClient';

export interface ImageTryOnStatus {
  enabled: boolean;
  reason: 'disabled' | 'not_configured' | 'budget_exhausted' | 'daily_limit_reached' | null;
  model: string;
  remainingBudgetUsd?: number;
  remainingRequests?: number;
}

export interface GenerateTryOnOptions {
  mannequinId?: string;
  comboKey?: string;
  layerOnTop?: boolean;
  adminTest?: boolean;
}

export const tryonApi = {
  status: () => api.get<ImageTryOnStatus>('/tryon/status'),

  async generateImage(
    productId: number,
    personImage: File | Blob,
    options: GenerateTryOnOptions = {},
  ): Promise<{ url: string; blob: Blob }> {
    const form = new FormData();
    form.append('productId', String(productId));
    if (options.mannequinId) form.append('mannequinId', options.mannequinId);
    if (options.comboKey) form.append('comboKey', options.comboKey);
    if (options.layerOnTop) form.append('layerOnTop', 'true');
    form.append('personImage', personImage, personImage instanceof File ? personImage.name : 'person.jpg');

    const url = options.adminTest ? '/api/admin/tryon/image' : '/api/tryon/image';
    const res = await fetch(url, {
      method: 'POST',
      body: form,
      credentials: 'include',
    });
    if (!res.ok) {
      let msg = 'تعذر توليد صورة التجربة';
      try {
        const data = await res.json();
        if (data?.error?.message) msg = data.error.message;
        else if (data?.message) msg = data.message;
      } catch {
        // ignore parse error
      }
      throw new Error(msg);
    }
    const blob = await res.blob();
    return { url: URL.createObjectURL(blob), blob };
  },
};
