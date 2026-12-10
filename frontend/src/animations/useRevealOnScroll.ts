import { useEffect, type RefObject } from 'react';
import { gsap, prefersReducedMotion } from './motion';

/** Reveals children matching `selector` with a short stagger as they enter the viewport. */
export function useRevealOnScroll(container: RefObject<HTMLElement | null>, selector: string, deps: unknown[] = []) {
  useEffect(() => {
    const root = container.current;
    if (!root || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => !el.dataset.revealed);
    gsap.set(items, { opacity: 0, y: 16 });
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        if (!visible.length) return;
        visible.forEach((el) => {
          el.dataset.revealed = '1';
          io.unobserve(el);
        });
        gsap.to(visible, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.06, clearProps: 'transform' });
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [container, selector, ...deps]);
}
