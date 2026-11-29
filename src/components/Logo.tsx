import { Helmet } from 'react-helmet-async';
import { useContent } from '../content/ContentContext';

/**
 * The samaj's logo, uploaded in Admin → Home and site settings. Until one is uploaded, the "BSO"
 * initials in a disc stand in. Size it with `--logo-size` on the className (default 52px).
 * `tone="dark"` is for maroon grounds: the logo sits on a cream disc so any colours read.
 * Decorative: every place it appears also shows the samaj's name as text.
 */
export function Logo({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const { site } = useContent();
  return site.logo
    ? <span className={`logo logo--${tone} ${className}`} aria-hidden="true"><img src={site.logo} alt="" decoding="async" /></span>
    : <span className={`logo-mark logo-mark--${tone} ${className}`} aria-hidden="true">BSO</span>;
}

/** Points the browser tab icon (and the home-screen icon) at the uploaded logo, when there is one. */
export function SiteIcon() {
  const { site } = useContent();
  if (!site.logo) return null;
  return (
    <Helmet>
      <link rel="icon" href={site.logo} />
      <link rel="apple-touch-icon" href={site.logo} />
    </Helmet>
  );
}
