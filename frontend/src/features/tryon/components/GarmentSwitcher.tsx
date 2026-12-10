import { cn } from '@/lib/cn';
import type { ColorOption, ProductCard, Variant } from '@/types/catalog';
import type { TryOnAsset } from '@/types/garment';

interface Props {
  assets: TryOnAsset[];
  colors: ColorOption[];
  color: string | null;
  onColor: (hex: string) => void;
  sizes: Variant[];
  size: string | null;
  onSize: (s: string) => void;
  products: ProductCard[];
  currentSlug: string;
  onProduct: (slug: string) => void;
}

/** Switches only among reference photos approved for live try-on. */
export function GarmentSwitcher({ assets, colors, color, onColor, sizes, size, onSize, products, currentSlug, onProduct }: Props) {
  const availableColors = assets
    .map((asset) => colors.find((option) => option.colorHex === asset.colorHex))
    .filter((option): option is ColorOption => Boolean(option));
  const assetForColor = (hex: string) => assets.find((asset) => asset.colorHex === hex);
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-3 text-xs font-bold text-ink-muted">الألوان المتاحة</p>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-3" role="group" aria-label="اختيار لون القطعة">
        {availableColors.map((c) => (
          <button
            key={c.colorHex}
            type="button"
            aria-pressed={c.colorHex === color}
            aria-label={c.colorNameAr}
            onClick={() => onColor(c.colorHex)}
            className={cn(
              'group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-sand-50 p-1 transition lg:w-full',
              c.colorHex === color ? 'border-accent ring-2 ring-accent/20' : 'border-sand-200 hover:border-sand-300',
            )}
          >
            {assetForColor(c.colorHex)?.normalizedUrl ? (
              <img
                src={assetForColor(c.colorHex)?.normalizedUrl}
                alt=""
                className="h-full w-full rounded-lg object-cover"
                loading="lazy"
              />
            ) : (
              <span className="grid h-full place-items-center rounded-lg" style={{ backgroundColor: c.colorHex }} aria-hidden />
            )}
            {c.colorHex === color && (
              <span className="absolute end-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-accent shadow-sm" aria-hidden />
            )}
          </button>
        ))}
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs font-bold text-ink-muted">المقاس</p>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="اختيار المقاس">
        {sizes.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.size === size} onClick={() => onSize(v.size)} disabled={v.stockQty <= 0}
            className={cn(
              'h-10 min-w-11 shrink-0 rounded-lg border px-3 text-sm font-bold disabled:opacity-40',
              v.size === size ? 'border-ink bg-ink text-white' : 'border-sand-200 bg-white text-ink hover:border-sand-300',
            )}>
            {v.size}
          </button>
        ))}
        </div>
      </div>

      {products.length > 1 && (
        <div>
          <p className="mb-3 text-xs font-bold text-ink-muted">قطع أخرى</p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="اختيار منتج آخر">
            {products.map((p) => (
              <button key={p.id} type="button" onClick={() => onProduct(p.slug)} aria-pressed={p.slug === currentSlug} aria-label={p.nameAr}
                className={cn(
                  'h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-sand-50 p-1',
                  p.slug === currentSlug ? 'border-ink' : 'border-sand-200 opacity-75 hover:opacity-100',
                )}>
                {p.coverUrl ? <img src={p.coverUrl} alt="" className="h-full w-full rounded-lg object-cover" loading="lazy" /> : <span className="block h-full rounded-lg bg-sand-100" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
