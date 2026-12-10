import { api } from '@/lib/apiClient';
import type { StoreSettings } from '@/types/settings';

export const settingsApi = {
  public: () => api.get<{ settings: StoreSettings }>('/settings').then((r) => r.settings),
};
