import { gsap } from 'gsap';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** GSAP with reduced-motion awareness: durations collapse to 0 when the user prefers less motion. */
export function animate(target: gsap.TweenTarget, vars: gsap.TweenVars) {
  return gsap.to(target, prefersReducedMotion() ? { ...vars, duration: 0, delay: 0, stagger: 0 } : vars);
}

export function animateFrom(target: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars = {}) {
  if (prefersReducedMotion()) return gsap.set(target, { ...to, clearProps: 'transform,opacity' });
  return gsap.fromTo(target, from, { ...to, clearProps: 'transform' });
}

export { gsap };
