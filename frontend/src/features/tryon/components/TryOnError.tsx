import { Button } from '@/components/ui/Button';
import { TRYON_ERROR_AR, type TryOnErrorCode } from '../lib/messages';

export function TryOnError({
  code,
  onRetry,
  onClose,
  retryLabel = 'حاول مرة أخرى',
}: {
  code: TryOnErrorCode;
  onRetry: () => void;
  onClose: () => void;
  retryLabel?: string;
}) {
  const m = TRYON_ERROR_AR[code];
  return (
    <div className="absolute inset-0 z-20 grid place-items-center bg-ink/85 p-4" role="alert">
      <div className="max-w-sm rounded-2xl bg-sand-50 p-6 text-center text-ink">
        <h2 className="text-xl font-extrabold">{m.title}</h2>
        <p className="mt-2 text-ink-soft">{m.body}</p>
        <div className="mt-6 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>إغلاق</Button>
          <Button className="flex-1" onClick={onRetry}>{retryLabel}</Button>
        </div>
      </div>
    </div>
  );
}
