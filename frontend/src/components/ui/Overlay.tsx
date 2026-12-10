import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useOverlayTransition, type OverlayVariant } from '@/animations/useOverlayTransition';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { cn } from '@/lib/cn';

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  variant: OverlayVariant;
  labelledBy?: string;
  label?: string;
  panelClassName?: string;
  children: ReactNode;
}

const POSITION: Record<OverlayVariant, string> = {
  modal: 'items-center justify-center p-4',
  drawer: 'justify-start',
  sheet: 'items-end',
};
const PANEL: Record<OverlayVariant, string> = {
  modal: 'w-full max-w-lg rounded-2xl',
  drawer: 'h-full w-[min(26rem,92vw)]',
  sheet: 'w-full rounded-t-2xl max-h-[85vh] overflow-y-auto pb-safe',
};

/** Shared modal/drawer/bottom-sheet shell: portal, backdrop, focus trap, Escape, GSAP transitions. */
export function Overlay({ open, onClose, variant, labelledBy, label, panelClassName, children }: OverlayProps) {
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const rendered = useOverlayTransition(open, panel, backdrop, variant);
  useFocusTrap(panel, open && rendered);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!rendered) return null;
  return createPortal(
    <div className={cn('fixed inset-0 z-modal flex', POSITION[variant])}>
      <div ref={backdrop} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={label}
        tabIndex={-1}
        className={cn('relative bg-sand-50 shadow-lift outline-none', PANEL[variant], panelClassName)}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
