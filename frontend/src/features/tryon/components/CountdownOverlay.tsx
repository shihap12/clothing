import { useRef } from 'react';
import { useTryOnCountdownAnimation } from '../hooks/useTryOnMotion';

export function CountdownOverlay({ count }: { count: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useTryOnCountdownAnimation(ref, count);
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-ink/70" role="status" aria-live="assertive">
      <span ref={ref} className="text-7xl font-extrabold tabular-nums text-white">{count}</span>
      <span className="sr-only">استعد للتجربة</span>
    </div>
  );
}
