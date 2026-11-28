import { useEffect, useRef } from 'react';
import { Icon } from './Icon';
import { Photo } from './Photo';
import s from './Lightbox.module.css';

interface Props { title: string; photos: (string | undefined)[]; index: number; onIndex: (i: number) => void; onClose: () => void }

export function Lightbox({ title, photos, index, onIndex, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const n = photos.length;
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; prev?.focus(); };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label={`${title}, photo ${index + 1} of ${n}`} className={s.dialog}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'Tab') { // keep focus inside the dialog
          const f = e.currentTarget.querySelectorAll<HTMLElement>('button');
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        }
      }}>
      <div className={s.top}>
        <span style={{ fontWeight: 600 }}>{index + 1} / {n} · {title}</span>
        <button ref={closeRef} type="button" className={s.close} onClick={onClose}><Icon name="close" size={18} stroke={2.4} />Close</button>
      </div>
      <div className={s.stage}>
        <button type="button" className={s.nav} onClick={() => go(-1)} aria-label="Previous photo"><Icon name="chevronLeft" size={24} stroke={2.4} /></button>
        <div className={s.frame}><Photo src={photos[index]} alt={`${title}, photo ${index + 1}`} label={`Photo ${index + 1}, full size`} dark eager /></div>
        <button type="button" className={s.nav} onClick={() => go(1)} aria-label="Next photo"><Icon name="chevronRight" size={24} stroke={2.4} /></button>
      </div>
      <div className={s.mobileNav}>
        <button type="button" className={s.nav} onClick={() => go(-1)} aria-label="Previous photo"><Icon name="chevronLeft" size={24} stroke={2.4} /></button>
        <button type="button" className={s.nav} onClick={() => go(1)} aria-label="Next photo"><Icon name="chevronRight" size={24} stroke={2.4} /></button>
      </div>
    </div>
  );
}
