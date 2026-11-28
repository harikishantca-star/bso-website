import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import Contact from '../pages/Contact';
import Memberships from '../pages/Memberships';

const wrap = (ui: React.ReactNode, path = '/') => render(<HelmetProvider><MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter></HelmetProvider>);

describe('contact form', () => {
  it('shows an error under each missing field and does not confirm', async () => {
    wrap(<Contact />);
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('Enter your first and last name')).toBeInTheDocument();
    expect(screen.getByText('Choose what your message is about')).toBeInTheDocument();
    expect(screen.queryByText('Message sent')).not.toBeInTheDocument();
  });
  it('sends a complete message', async () => {
    wrap(<Contact />, '/contact-us?topic=Membership');
    fireEvent.input(screen.getByLabelText('Full name'), { target: { value: 'Asha Joshi' } });
    fireEvent.input(screen.getByRole('textbox', { name: 'Email' }), { target: { value: 'asha@example.com' } });
    fireEvent.input(screen.getByRole('textbox', { name: 'Phone' }), { target: { value: '4165550123' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Email' }));
    fireEvent.click(screen.getByRole('radio', { name: 'No' }));
    fireEvent.input(screen.getByLabelText('How can we help you?'), { target: { value: 'How do I renew my family membership?' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    await waitFor(() => expect(screen.getByText('Message sent')).toBeInTheDocument(), { timeout: 3000 });
  });
});

describe('memberships', () => {
  it('lists both plans with price-matched buttons that open in a new tab', () => {
    wrap(<Memberships />);
    const fam = screen.getByRole('link', { name: /Buy Family membership · \$50/ });
    expect(fam).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: /Buy Single membership · \$40/ })).toBeInTheDocument();
  });
});
