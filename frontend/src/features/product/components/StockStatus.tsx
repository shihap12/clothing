import type { Variant } from '@/types/catalog';

export function StockStatus({ variant }: { variant: Variant | null }) {
  if (!variant) return <p className="text-sm text-ink-muted">اختر المقاس لمعرفة التوفر</p>;
  if (variant.stockQty <= 0) return <p className="text-sm font-bold text-danger">غير متوفر حالياً</p>;
  if (variant.stockQty <= 3) return <p className="text-sm font-bold text-warning">متبقٍ {variant.stockQty} قطع فقط</p>;
  return <p className="text-sm font-bold text-success">متوفر</p>;
}
