import { gsap } from 'gsap';
import { useLayoutEffect, type RefObject } from 'react';

function canAnimate() {
  return typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useTryOnEntranceAnimation(target: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = target.current;
    if (!element || !canAnimate()) return;
    const context = gsap.context(() => {
      gsap.fromTo(element, { opacity: 0, y: 12, filter: 'blur(5px)' }, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.55,
        ease: 'expo.out',
        clearProps: 'all',
      });
    }, element);
    return () => context.revert();
  }, [target]);
}

export function useTryOnCountdownAnimation(target: RefObject<HTMLElement | null>, count: number | null) {
  useLayoutEffect(() => {
    const element = target.current;
    if (!element || count === null || !canAnimate()) return;
    gsap.fromTo(element, { scale: 0.72, opacity: 0, filter: 'blur(8px)' }, {
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.38,
      ease: 'expo.out',
      overwrite: true,
    });
    return () => { gsap.killTweensOf(element); };
  }, [count, target]);
}
