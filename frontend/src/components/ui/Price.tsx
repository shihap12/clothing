import { useSettings } from '@/hooks/useSettings';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/cn';

export function Price({ value, compareAt, className }: { value: number; compareAt?: number | null; className?: string }) {
  const { data } = useSettings();
  const currency = data?.currency ?? 'ILS';
  return (
    <span className={cn('inline-flex items-baseline gap-2', className)}>
      <span className="font-extrabold">{formatMoney(value, currency)}</span>
      {compareAt && compareAt > value && (
        <span className="text-sm text-ink-muted line-through">
          <span className="sr-only">السعر قبل الخصم </span>
          {formatMoney(compareAt, currency)}
        </span>
      )}
    </span>
  );
}
