import { useLayoutEffect, type RefObject } from 'react';
import { animateFrom } from './motion';

/** Subtle fade/slide-up when a page mounts (key changes re-trigger it). */
export function usePageTransition(ref: RefObject<HTMLElement | null>, key: string) {
  useLayoutEffect(() => {
    if (!ref.current) return;
    const tween = animateFrom(ref.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    return () => {
      tween.kill();
    };
  }, [ref, key]);
}
