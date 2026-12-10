import { Link } from 'react-router';
import { Price } from '@/components/ui/Price';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { TrashIcon } from '@/components/ui/icons';
import type { CartLine } from '@/types/cart';

interface Props {
  line: CartLine;
  onQty: (qty: number) => void;
  onRemove: () => void;
}

export function CartLineRow({ line, onQty, onRemove }: Props) {
  return (
    <li className="flex gap-4 border-b border-sand-200 py-4">
      <Link to={`/product/${line.slug}`} className="h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-sand-100" style={{ width: '5.5rem' }}>
        {line.imageUrl && <img src={line.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />}
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <Link to={`/product/${line.slug}`} className="font-bold">
          {line.nameAr}
        </Link>
        <p className="text-sm text-ink-muted">
          {line.colorNameAr} · {line.size}
        </p>
        {!line.available && <p className="text-sm font-bold text-danger">الكمية غير متوفرة حالياً</p>}
        <div className="mt-auto flex items-center justify-between gap-2">
          <QtyStepper value={line.qty} max={Math.max(1, Math.min(20, line.stockQty))} onChange={onQty} label={`كمية ${line.nameAr}`} />
          <Price value={line.unitPrice * line.qty} />
          <button type="button" onClick={onRemove} className="rounded-lg p-2 text-ink-muted hover:bg-sand-100 hover:text-danger" aria-label={`حذف ${line.nameAr}`}>
            <TrashIcon width={18} height={18} />
          </button>
        </div>
      </div>
    </li>
  );
}
