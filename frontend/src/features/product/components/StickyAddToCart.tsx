import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';

interface Props {
  price: number;
  onAdd: () => void;
  pending: boolean;
  disabled: boolean;
  /** Optional try-on button, so the camera entry point stays visible on phones. */
  tryOn?: ReactNode;
}

/** Mobile sticky bar so "add to cart" (and "try it on") are always reachable. */
export function StickyAddToCart({ price, onAdd, pending, disabled, tryOn }: Props) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-header border-t border-sand-200 bg-sand-50/95 px-4 pt-3 pb-safe backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Price value={price} className="text-lg" />
        {tryOn}
        <Button className="flex-1" onClick={onAdd} loading={pending} disabled={disabled}>
          أضف إلى السلة
        </Button>
      </div>
    </div>
  );
}
