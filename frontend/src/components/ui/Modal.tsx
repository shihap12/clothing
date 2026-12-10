import { useId, type ReactNode } from 'react';
import { CloseIcon } from './icons';
import { Overlay } from './Overlay';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

const WIDTH = { md: '', lg: 'max-w-2xl', xl: 'max-w-4xl' };

export function Modal({ open, onClose, title, children, footer, size = 'md' }: ModalProps) {
  const id = useId();
  return (
    <Overlay open={open} onClose={onClose} variant="modal" labelledBy={id} panelClassName={WIDTH[size]}>
      <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
        <h2 id={id} className="text-lg font-extrabold">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="rounded-lg p-1.5 hover:bg-sand-100" aria-label="إغلاق">
          <CloseIcon />
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-sand-200 px-5 py-3">{footer}</div>}
    </Overlay>
  );
}
