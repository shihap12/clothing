import { useLayoutEffect, useState, type RefObject } from 'react';
import { gsap, prefersReducedMotion } from './motion';

export type OverlayVariant = 'modal' | 'drawer' | 'sheet';

const FROM: Record<OverlayVariant, gsap.TweenVars> = {
  modal: { opacity: 0, scale: 0.96, y: 8 },
  drawer: { xPercent: 100 }, // RTL: drawer slides in from the start (right) edge
  sheet: { yPercent: 100 },
};
const TO: Record<OverlayVariant, gsap.TweenVars> = {
  modal: { opacity: 1, scale: 1, y: 0 },
  drawer: { xPercent: 0 },
  sheet: { yPercent: 0 },
};

/**
 * Keeps an overlay mounted while its exit animation plays.
 * Returns `rendered` (whether to render the DOM at all).
 */
export function useOverlayTransition(
  open: boolean,
  panel: RefObject<HTMLElement | null>,
  backdrop: RefObject<HTMLElement | null>,
  variant: OverlayVariant,
) {
  const [rendered, setRendered] = useState(open);
  // Adjust state during render when the overlay opens (no effect round-trip).
  if (open && !rendered) setRendered(true);

  useLayoutEffect(() => {
    if (!rendered || !panel.current || !backdrop.current) return;
    const reduced = prefersReducedMotion();
    const d = reduced ? 0 : 0.28;
    if (open) {
      gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: d });
      gsap.fromTo(panel.current, FROM[variant], { ...TO[variant], duration: d, ease: 'power3.out' });
    } else {
      gsap.to(backdrop.current, { opacity: 0, duration: d });
      gsap.to(panel.current, { ...FROM[variant], duration: d * 0.8, ease: 'power2.in', onComplete: () => setRendered(false) });
    }
  }, [open, rendered, panel, backdrop, variant]);

  return rendered;
}
