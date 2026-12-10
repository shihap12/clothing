import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn('rounded-full px-3 py-1.5 text-sm font-bold ring-1', active ? 'bg-ink text-white ring-ink' : 'bg-white ring-sand-300 hover:bg-sand-100')}>
      {children}
    </button>
  );
}
