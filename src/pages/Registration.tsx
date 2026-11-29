import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { splitEvents } from '../lib/events';
import { cad } from '../lib/price';
import { registrationSchema, type RegistrationForm } from '../lib/schemas';
import { Consent, Honeypot, RadioGroup, SelectField, Sent, SubmitRow, TextField, useSend } from '../components/Form';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { Silk } from '../components/Silk';
import { SectionArtwork } from '../components/artwork';

export default function Registration() {
  const { events, pricing } = useContent();
  const [params] = useSearchParams();
  const { upcoming } = splitEvents(events);
  const pre = upcoming.find((e) => e.slug === params.get('event'))?.slug ?? '';
  const methods = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { event: pre, adults: 2, children: 0 } as Partial<RegistrationForm>,
  });
  const send = useSend('registration', methods);
  const v = methods.getValues();
  const eventTitle = upcoming.find((e) => e.slug === v.event)?.title ?? 'the event';
  const m = pricing.memberships;

  return (
    <>
      <Seo path="/events/registration" title="Event registration" description="Register your family for a Brahmin Samaj of Ontario event." />
      <PageHead trail={[{ label: 'Events', to: '/events' }, { label: 'Event registration' }]} title="Register your family for an event"
        intro="Tell us who is coming so the committee can plan food and space. Registration is for paid members." />
      <section className="cultural-section" style={{ padding: '72px 0 112px' }}>
        <SectionArtwork scene="register" />
        <div className="wrap split" style={{ alignItems: 'flex-start', gap: '48px 64px' }}>
          <div className="card" style={{ flex: '1.6 1 520px', padding: 'clamp(22px, 4vw, 40px)' }}>
            {send.status === 'sent' ? (
              <Sent title={`You’re registered for ${eventTitle}`} preview={send.preview}>
                <p>A committee member will be in touch at {v.email} if anything changes.</p>
                <Link className="btn btn-outline" to="/events" style={{ marginTop: 16 }}>Back to events</Link>
              </Sent>
            ) : (
              <FormProvider {...methods}>
                <form onSubmit={send.onSubmit} noValidate className="form-grid">
                  <Honeypot />
                  <SelectField name="event" label="Event" span options={upcoming.map((e) => ({ value: e.slug, label: e.title }))} />
                  <TextField name="name" label="Full name" autoComplete="name" />
                  <TextField name="email" label="Email" type="email" autoComplete="email" />
                  <TextField name="phone" label="Phone" type="tel" autoComplete="tel" />
                  <RadioGroup name="member" legend="Are you a paid BSO member?" options={['Yes', 'No']} />
                  <TextField name="adults" label="Adults attending" type="number" inputMode="numeric" hint="Age 18 and over" />
                  <TextField name="children" label="Children attending" type="number" inputMode="numeric" hint="Under 18" />
                  <Consent name="photo">I understand photos are taken at BSO events and may appear in the <Link to="/media">Media</Link> albums. I can ask for any photo to be removed. See the <Link to="/website-disclaimer">Website Disclaimer</Link>.</Consent>
                  <SubmitRow label="Send registration" busy={methods.formState.isSubmitting} error={send.error} errorCount={Object.keys(methods.formState.errors).length} />
                </form>
              </FormProvider>
            )}
          </div>
          <aside aria-label="Before you register" className="stack" style={{ flex: '1 1 300px', gap: 18 }}>
            <div className="stack silk" style={{ background: 'var(--color-primary-surface)', color: 'var(--color-text-inverse)', borderRadius: 22, padding: 30, gap: 14 }}>
              <Silk />
              <h2 style={{ color: 'var(--color-text-inverse)', fontSize: 28 }}>Not a member yet?</h2>
              <p style={{ fontSize: 17, color: 'var(--color-text-on-primary)' }}>Events are for paid members. {m.map((t) => `${t.name} membership is ${cad(t.priceCad)} a year`).join('; ')}.</p>
              <Link className="btn btn-primary" to="/get-involved/memberships">Buy a membership</Link>
            </div>
            <p className="muted" style={{ fontSize: 17, padding: '0 6px' }}>Questions about an event? <Link to="/contact-us">Write to the committee</Link>.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
