import type { ReactNode } from 'react';
import { track } from '../lib/analytics';
import { useContent } from '../content/ContentContext';

/** Every payment opens its Square checkout in a new tab; clicks are counted in analytics. */
export function PayLink({ href, event, label, children, className = 'btn btn-primary', style }:
  { href: string; event: string; label: string; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <a className={className} style={style} href={href} target="_blank" rel="noopener noreferrer"
      onClick={() => track(event, { item: label })}>
      {children}
      <span className="sr-only"> (opens Square checkout in a new tab)</span>
    </a>
  );
}

export function PaymentNote() {
  const { pricing } = useContent();
  return (
    <p className="muted" style={{ fontSize: 17 }}>
      Payment opens Square checkout in a new tab{pricing.debitOnlyNote ? ', debit cards only' : ''}. No card details touch this site.
    </p>
  );
}
