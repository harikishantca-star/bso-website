import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';
import { Silk } from './Silk';
import { SectionArtwork } from './artwork';

export function PageHead({ trail, title, intro, children }: { trail: Crumb[]; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="pagehead silk">
      <Silk />
      <SectionArtwork scene="pagehead" reveal={false} />
      <div className="wrap">
        <Breadcrumbs trail={trail} />
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
      <div className="bandhani strip" aria-hidden="true" />
    </section>
  );
}
