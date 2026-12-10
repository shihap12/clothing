import { Select } from '@/components/ui/Select';
import type { ProductFilters } from '@/types/catalog';
import { SORT_OPTIONS } from '../constants';

export function SortSelect({ value, onChange }: { value: ProductFilters['sort']; onChange: (v: ProductFilters['sort']) => void }) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-ink-muted">
        الترتيب
      </label>
      <Select id="sort" value={value} onChange={(e) => onChange(e.target.value as ProductFilters['sort'])} className="w-44">
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
