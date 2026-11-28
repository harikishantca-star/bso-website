export interface NavItem { label: string; to: string; children?: { label: string; to: string }[] }

export const NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about-us', children: [
    { label: 'About Us', to: '/about-us' },
    { label: 'Committee', to: '/about-us/committee' },
    { label: 'Our Sponsors', to: '/about-us/our-sponsors' } ] },
  { label: 'Events', to: '/events', children: [
    { label: 'Upcoming events', to: '/events' },
    { label: 'Past events', to: '/events#past' },
    { label: 'Event registration', to: '/events/registration' } ] },
  { label: 'Get Involved', to: '/get-involved', children: [
    { label: 'Memberships', to: '/get-involved/memberships' },
    { label: 'Sponsorship', to: '/get-involved/sponsorship' },
    { label: 'Donations', to: '/get-involved/donations' },
    { label: 'Volunteer', to: '/get-involved/volunteer' } ] },
  { label: 'Media', to: '/media' },
  { label: 'Contact Us', to: '/contact-us' },
];
