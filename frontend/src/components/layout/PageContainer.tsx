import { useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { usePageTransition } from '@/animations/usePageTransition';
import { cn } from '@/lib/cn';

/** Standard page wrapper with the GSAP page-enter transition. */
export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  usePageTransition(ref, pathname);
  return (
    <div ref={ref} className={cn('container py-6 md:py-10', className)}>
      {children}
    </div>
  );
}
