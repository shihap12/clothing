import { cn } from '@/lib/cn';
import type { ColorOption } from '@/types/catalog';

export function ColorSelector({ colors, value, onChange }: { colors: ColorOption[]; value: string | null; onChange: (hex: string) => void }) {
  const current = colors.find((c) => c.colorHex === value);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">
        اللون: <span className="font-medium text-ink-soft">{current?.colorNameAr}</span>
      </legend>
      <div className="flex flex-wrap gap-3">
        {colors.map((c) => (
          <button
            key={c.colorHex}
            type="button"
            aria-pressed={c.colorHex === value}
            aria-label={`${c.colorNameAr}${c.hasTryOn ? ' (متاح للتجربة)' : ''}`}
            onClick={() => onChange(c.colorHex)}
            className={cn('relative h-10 w-10 rounded-full ring-1 ring-sand-300 ring-offset-2', c.colorHex === value && 'ring-2 ring-accent')}
            style={{ backgroundColor: c.colorHex }}
          >
            {c.hasTryOn && (
              <span className="absolute -bottom-1 -end-1 grid h-5 w-5 place-items-center rounded-full bg-[#e87a3d] text-[10px] font-bold text-white" aria-hidden>
                3D
              </span>
            )}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
