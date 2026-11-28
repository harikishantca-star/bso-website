import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom/server';
import { routes } from './routes';
import { bundled, type ContentBundle } from './content';
import { ContentProvider } from './content/ContentContext';

export const pathsFor = (c: ContentBundle) => [
  '/', '/about-us', '/about-us/committee', '/about-us/our-sponsors', '/events', '/events/registration',
  ...c.events.map((e) => `/events/${e.slug}`), '/get-involved', '/get-involved/memberships', '/get-involved/sponsorship',
  '/get-involved/donations', '/get-involved/volunteer', '/media', ...c.galleries.map((g) => `/media/${g.slug}`),
  '/contact-us', '/website-disclaimer', '/privacy-policy',
];

export const paths = pathsFor(bundled);

export async function render(url: string, content: ContentBundle = bundled) {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`https://www.brahminsamajontario.org${url}`));
  if (context instanceof Response) throw context;
  const router = createStaticRouter(handler.dataRoutes, context);
  const helmetContext: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <StrictMode>
      <HelmetProvider context={helmetContext}>
        <ContentProvider initial={content} live={false}>
          <StaticRouterProvider router={router} context={context} hydrate={false} />
        </ContentProvider>
      </HelmetProvider>
    </StrictMode>,
  );
  const h = helmetContext.helmet;
  const head = h ? [h.title.toString(), h.meta.toString(), h.link.toString(), h.script.toString()].join('\n') : '';
  return { html, head };
}

export { bundled };
