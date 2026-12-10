import { useState, type FormEvent } from 'react';
import { SearchIcon } from '@/components/ui/icons';
import { Input } from '@/components/ui/Input';

/** Catalog search (always visible, including on phones where the header search is hidden). */
export function SearchBox({ value, onSearch }: { value?: string; onSearch: (q: string | undefined) => void }) {
  const [q, setQ] = useState(value ?? '');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(q.trim() || undefined);
  };
  return (
    <form role="search" onSubmit={submit} className="relative w-full sm:w-64">
      <Input aria-label="ابحث عن منتج" placeholder="ابحث بالاسم…" value={q} onChange={(e) => setQ(e.target.value)} className="ps-10" />
      <SearchIcon className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-muted" width={18} height={18} />
    </form>
  );
}
