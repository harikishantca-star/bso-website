import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom';
import { routes } from './routes';
import { ContentProvider } from './content/ContentContext';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/hind/latin-400.css';
import '@fontsource/hind/latin-500.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/latin-700.css';
import './styles/global.css';

const hash = import.meta.env.VITE_ROUTER === 'hash';
const router = hash ? createHashRouter(routes) : createBrowserRouter(routes);

const app = (
  <StrictMode>
    <HelmetProvider>
      <ContentProvider>
        <RouterProvider router={router} />
      </ContentProvider>
    </HelmetProvider>
  </StrictMode>
);

// Prerendered HTML paints first (and is what search engines read); the app then takes over.
createRoot(document.getElementById('root')!).render(app);

const plausible = import.meta.env.VITE_PLAUSIBLE_DOMAIN;
if (plausible) {
  const s = document.createElement('script');
  s.defer = true; s.dataset.domain = plausible; s.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(s);
  (window as unknown as { plausible: unknown }).plausible = (window as unknown as { plausible?: unknown }).plausible ??
    function (...args: unknown[]) { ((window as unknown as { plausible: { q?: unknown[] } }).plausible.q ??= []).push(args); };
}
