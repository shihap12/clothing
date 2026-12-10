import { useEffect, useState } from 'react';

export function useTryOnCountdown(active: boolean, onComplete: () => void) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const timers = [
      window.setTimeout(() => setCount(3), 0),
      window.setTimeout(() => setCount(2), 1000),
      window.setTimeout(() => setCount(1), 2000),
      window.setTimeout(() => {
        setCount(null);
        onComplete();
      }, 3000),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [active, onComplete]);

  return active ? count : null;
}
