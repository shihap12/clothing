import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/services/settings.api';

export const SETTINGS_KEY = ['settings', 'public'];

export function useSettings() {
  return useQuery({ queryKey: SETTINGS_KEY, queryFn: settingsApi.public, staleTime: 5 * 60_000 });
}
