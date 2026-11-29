import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import s from './Modal.module.css';

/**
 * An accessible dialog on the browser's own <dialog>: the page behind goes inert, Escape and a click
 * outside close it, and focus returns to whatever opened it. Render it only while open.
 */
export function Modal({ labelledBy, onClose, className = '', children }: { labelledBy: string; onClose: () => void; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  // Whatever had focus when the dialog first rendered (read before the dialog takes focus).
  const [opener] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)));
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => { if (opener?.isConnected) opener.focus(); };
  }, [opener]);
  return (
    <dialog ref={ref} className={`${s.dialog} ${className}`} aria-labelledby={labelledBy}
      onClose={onClose} onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className={s.close} onClick={onClose} aria-label="Close"><Icon name="close" size={22} /></button>
      {children}
    </dialog>
  );
}
