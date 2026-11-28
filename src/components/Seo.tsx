import { Helmet } from 'react-helmet-async';
import { useContent } from '../content/ContentContext';

interface Props { title: string; description: string; path: string; jsonLd?: object }

export function Seo({ title, description, path, jsonLd }: Props) {
  const { site } = useContent();
  const full = path === '/' ? `${site.name} · Since 1971` : `${title} · ${site.name}`;
  const url = site.siteUrl + path;
  return (
    <Helmet>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${site.siteUrl}/og-image.png`} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
