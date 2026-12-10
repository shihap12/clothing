import { Link } from 'react-router';
import { cn } from '@/lib/cn';

export function TryOnButton({ slug, color, size, className }: { slug: string; color: string; size: string | null; className?: string }) {
  const q = new URLSearchParams({ color, ...(size ? { size } : {}) });
  return (
    <Link
      to={`/try-on/${slug}?${q}`}
      className={cn('inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-lg font-extrabold text-white shadow-card hover:brightness-110', className)}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
        <path d="M12 6a2 2 0 1 0-2-2c0 1.1.9 2 2 2Zm0 0v2.2l8.2 5.1A1.5 1.5 0 0 1 19.4 16H4.6a1.5 1.5 0 0 1-.8-2.7L12 8.2Z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      جرّبها على الملكان
    </Link>
  );
}
