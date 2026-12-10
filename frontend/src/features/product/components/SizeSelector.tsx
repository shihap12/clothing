import { cn } from '@/lib/cn';
import type { Variant } from '@/types/catalog';

export function SizeSelector({ variants, value, onChange }: { variants: Variant[]; value: string | null; onChange: (s: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">المقاس</legend>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const out = v.stockQty <= 0;
          return (
            <button
              key={v.id}
              type="button"
              disabled={out}
              aria-pressed={v.size === value}
              onClick={() => onChange(v.size)}
              className={cn(
                'h-11 min-w-12 rounded-xl border px-3 font-bold transition',
                v.size === value
                  ? 'border-[#e87a3d] bg-[#e87a3d] text-white'
                  : 'border-white/15 bg-[#232327] text-neutral-100 hover:border-white/30',
                out && 'cursor-not-allowed opacity-40 line-through',
              )}
            >
              {v.size}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
