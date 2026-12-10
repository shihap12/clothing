import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { GarmentStatus } from '@/types/garment';

const MAP: Record<GarmentStatus, [string, BadgeTone]> = {
  draft: ['مسودة', 'warning'],
  approved: ['معتمدة', 'success'],
  rejected: ['مرفوضة', 'danger'],
};

export function GarmentStatusBadge({ status }: { status: GarmentStatus }) {
  const [label, tone] = MAP[status];
  return <Badge tone={tone}>{label}</Badge>;
}
