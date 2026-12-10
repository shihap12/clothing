import { useToastStore } from '@/stores/toastStore';
import { cn } from '@/lib/cn';
import { CloseIcon } from './icons';

const TONE = { success: 'bg-success', error: 'bg-danger', info: 'bg-ink' };

/** Screen-reader friendly toast stack (polite live region). */
export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3 z-toast flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'} className={cn('pointer-events-auto flex max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lift', TONE[t.kind])}>
          <span className="flex-1">{t.message}</span>
          <button type="button" onClick={() => dismiss(t.id)} aria-label="إغلاق" className="opacity-80 hover:opacity-100">
            <CloseIcon width={16} height={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
