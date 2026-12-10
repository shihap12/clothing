import type { AdminSettings } from '@/types/settings';

export interface SectionProps {
  s: AdminSettings;
  set: (patch: Partial<AdminSettings>) => void;
}
