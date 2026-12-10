import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { SearchIcon } from '../ui/icons';

export function HeaderSearch() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/shop?search=${encodeURIComponent(q.trim())}` : '/shop');
  };
  return (
    <form role="search" onSubmit={submit} className="relative hidden xl:block">
      <label htmlFor="header-search" className="sr-only">
        ابحث عن منتج
      </label>
      <input
        id="header-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ابحث…"
        className="h-10 w-56 rounded-xl border-0 bg-sand-100 ps-10 pe-3 text-sm ring-1 ring-transparent focus:ring-accent"
      />
      <SearchIcon className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-muted" width={18} height={18} />
    </form>
  );
}
