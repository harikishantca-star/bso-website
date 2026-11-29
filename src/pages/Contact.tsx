import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { contactSchema, INQUIRY_TYPES, type ContactForm } from '../lib/schemas';
import { Consent, Honeypot, PrivacyLink, RadioGroup, Sent, SubmitRow, TextField, useSend } from '../components/Form';
import { FacebookMark, InstagramMark } from '../components/Icon';
import { PageHead } from '../components/PageHead';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export default function Contact() {
  const { site } = useContent();
  const [params] = useSearchParams();
  const topic = INQUIRY_TYPES.find((t) => t === params.get('topic'));
  const methods = useForm<ContactForm>({ resolver: zodResolver(contactSchema), defaultValues: topic ? { topic } : {} });
  const send = useSend('contact', methods);
  const v = methods.getValues();
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mailingAddress)}`;
  return (
    <>
      <Seo path="/contact-us" title="Contact Us" description="Contact the Brahmin Samaj of Ontario committee about events, membership, sponsorship or matrimonial inquiries." />
      <PageHead trail={[{ label: 'Contact Us' }]} title="Write to the committee"
        intro="Questions about an event, membership, sponsorship or a matrimonial inquiry? Pick a topic so your message reaches the right person." />
      <section className="cultural-section" style={{ padding: '72px 0 clamp(112px, 14vw, 200px)' }}>
        <SectionArtwork scene="contact" />
        <div className="wrap split" style={{ alignItems: 'flex-start', gap: '48px 64px' }}>
          <div className="card" style={{ flex: '1.6 1 520px', padding: 'clamp(22px, 4vw, 40px)' }}>
            {send.status === 'sent' ? (
              <Sent title="Message sent" preview={send.preview}>
                <p>Thank you, {v.name.split(' ')[0]}. A committee member will reply by {v.pref.toLowerCase()}.</p>
                <button type="button" className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => { methods.reset(); send.reset(); }}>Send another message</button>
              </Sent>
            ) : (
              <FormProvider {...methods}>
                <form onSubmit={send.onSubmit} noValidate className="form-grid">
                  <Honeypot />
                  <TextField name="name" label="Full name" autoComplete="name" />
                  <TextField name="email" label="Email" type="email" autoComplete="email" />
                  <TextField name="phone" label="Phone" type="tel" autoComplete="tel" />
                  <RadioGroup name="pref" legend="How should we contact you?" options={['Phone', 'Email']} />
                  <RadioGroup name="member" legend="Are you a paid BSO member?" options={['Yes', 'No']} />
                  <RadioGroup name="topic" legend="What is your message about?" options={INQUIRY_TYPES} span />
                  <TextField name="message" label="How can we help you?" multiline span />
                  <Consent name="consent">BSO may use these details to reply to my message, as set out in the <PrivacyLink />.</Consent>
                  <SubmitRow label="Send message" busy={methods.formState.isSubmitting} error={send.error} errorCount={Object.keys(methods.formState.errors).length} />
                </form>
              </FormProvider>
            )}
          </div>
          <aside aria-label="Other ways to reach us" className="stack" style={{ flex: '1 1 320px', gap: 20 }}>
            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 18, fontSize: 18 }}>
              <div><dt style={{ fontWeight: 700 }}>Email</dt><dd style={{ margin: 0 }}><a href={`mailto:${site.email}`} style={{ wordBreak: 'break-word' }}>{site.email}</a></dd></div>
              <div><dt style={{ fontWeight: 700 }}>Mailing address</dt><dd style={{ margin: 0 }}>{site.mailingAddress}</dd></div>
              {site.phone && <div><dt style={{ fontWeight: 700 }}>Phone</dt><dd style={{ margin: 0 }}><a href={`tel:${site.phone}`}>{site.phone}</a></dd></div>}
            </dl>
            <iframe title={`Map of ${site.mailingAddress}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(site.mailingAddress)}&z=13&output=embed`}
              loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={{ border: 0, width: '100%', aspectRatio: '4 / 3', borderRadius: 22, background: 'var(--color-surface-secondary)' }} />
            <a className="btn btn-outline" href={mapHref} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start' }}>Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span></a>
            <div className="row">
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '0 20px' }}><FacebookMark size={20} />Facebook</a>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '0 20px' }}><InstagramMark size={20} />Instagram</a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
