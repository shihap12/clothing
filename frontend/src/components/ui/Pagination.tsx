import { Button } from './Button';

export function Pagination({ page, pageSize, total, onChange }: { page: number; pageSize: number; total: number; onChange: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="الصفحات" className="flex items-center justify-center gap-3 py-4">
      <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        السابق
      </Button>
      <span className="text-sm text-ink-muted">
        صفحة {page} من {pages}
      </span>
      <Button size="sm" variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        التالي
      </Button>
    </nav>
  );
}
