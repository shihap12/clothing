import { useId, type ReactNode } from 'react';
import { CloseIcon } from './icons';
import { Overlay } from './Overlay';

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <Overlay open={open} onClose={onClose} variant="drawer" labelledBy={id} panelClassName="flex flex-col">
      <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
        <h2 id={id} className="text-lg font-extrabold">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-sand-100" aria-label="إغلاق">
          <CloseIcon />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
    </Overlay>
  );
}
