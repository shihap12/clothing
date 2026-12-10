import { useId, type ReactNode } from 'react';
import { Overlay } from './Overlay';

export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Overlay open={open} onClose={onClose} variant="sheet" labelledBy={id}>
      <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-sand-300" aria-hidden />
      <h2 id={id} className="px-5 pt-3 text-lg font-extrabold">
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </Overlay>
  );
}
