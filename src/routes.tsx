import type { RouteObject } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Committee from './pages/Committee';
import Sponsors from './pages/Sponsors';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Registration from './pages/Registration';
import GetInvolved from './pages/GetInvolved';
import Memberships from './pages/Memberships';
import Sponsorship from './pages/Sponsorship';
import Donations from './pages/Donations';
import Volunteer from './pages/Volunteer';
import Media from './pages/Media';
import Album from './pages/Album';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

export const routes: RouteObject[] = [
  // The admin portal loads as its own bundle, so public pages never download it.
  { path: '/admin/*', lazy: () => import('./admin/AdminApp').then((m) => ({ Component: m.default })) },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about-us', element: <About /> },
      { path: '/about-us/committee', element: <Committee /> },
      { path: '/about-us/our-sponsors', element: <Sponsors /> },
      { path: '/events', element: <Events /> },
      { path: '/events/registration', element: <Registration /> },
      { path: '/events/:slug', element: <EventDetail /> },
      { path: '/get-involved', element: <GetInvolved /> },
      { path: '/get-involved/memberships', element: <Memberships /> },
      { path: '/get-involved/sponsorship', element: <Sponsorship /> },
      { path: '/get-involved/donations', element: <Donations /> },
      { path: '/get-involved/volunteer', element: <Volunteer /> },
      { path: '/media', element: <Media /> },
      { path: '/media/:slug', element: <Album /> },
      { path: '/contact-us', element: <Contact /> },
      { path: '/website-disclaimer', element: <Legal doc="disclaimer" /> },
      { path: '/privacy-policy', element: <Legal doc="privacy" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
