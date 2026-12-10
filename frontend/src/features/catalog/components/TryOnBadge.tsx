import { CameraIcon } from '@/components/ui/icons';

export function TryOnBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white shadow-card">
      <CameraIcon width={14} height={14} />
      جرّبها
    </span>
  );
}
