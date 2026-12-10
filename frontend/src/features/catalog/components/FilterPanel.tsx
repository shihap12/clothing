import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import type { ProductFilters } from '@/types/catalog';
import { COLOR_OPTIONS, SIZE_OPTIONS } from '../constants';
import { FilterChip } from './FilterChip';
import { useCategories } from '../hooks/useCatalogQueries';

interface Props {
  filters: ProductFilters;
  update: (patch: Partial<ProductFilters>) => void;
  reset: () => void;
}

export function FilterPanel({ filters, update, reset }: Props) {
  const { data: categories } = useCategories();
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-bold">التصنيف</legend>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={!filters.category} onClick={() => update({ category: undefined })}>
            الكل
          </FilterChip>
          {categories?.map((c) => (
            <FilterChip key={c.id} active={filters.category === c.slug} onClick={() => update({ category: c.slug })}>
              {c.nameAr}
            </FilterChip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">المقاس</legend>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <FilterChip key={s} active={filters.size === s} onClick={() => update({ size: filters.size === s ? undefined : s })}>
              {s}
            </FilterChip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">اللون</legend>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              key={c.hex}
              type="button"
              aria-pressed={filters.color === c.hex}
              aria-label={c.name}
              title={c.name}
              onClick={() => update({ color: filters.color === c.hex ? undefined : c.hex })}
              className={cn('h-8 w-8 rounded-full ring-1 ring-sand-300 ring-offset-2', filters.color === c.hex && 'ring-2 ring-accent')}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-bold">السعر</legend>
        <div className="flex items-center gap-2">
          <Input type="number" min={0} inputMode="numeric" aria-label="أقل سعر" placeholder="من" defaultValue={filters.minPrice} onBlur={(e) => update({ minPrice: e.target.value ? Number(e.target.value) : undefined })} />
          <Input type="number" min={0} inputMode="numeric" aria-label="أعلى سعر" placeholder="إلى" defaultValue={filters.maxPrice} onBlur={(e) => update({ maxPrice: e.target.value ? Number(e.target.value) : undefined })} />
        </div>
      </fieldset>
      <Checkbox label="متاح لغرفة القياس" checked={Boolean(filters.hasTryOn)} onChange={(e) => update({ hasTryOn: e.target.checked || undefined })} />
      <Button variant="ghost" size="sm" onClick={reset}>
        مسح الفلاتر
      </Button>
    </div>
  );
}
