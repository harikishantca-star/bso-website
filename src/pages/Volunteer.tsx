import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { volunteerSchema, VOLUNTEER_EVENTS, type VolunteerForm } from '../lib/schemas';
import { CheckGroup, Consent, Honeypot, PrivacyLink, RadioGroup, Sent, SubmitRow, TermsLink, TextField, useSend } from '../components/Form';
import { PageHead } from '../components/PageHead';
import { Photo } from '../components/Photo';
import { Seo } from '../components/Seo';
import { SectionArtwork } from '../components/artwork';

export default function Volunteer() {
  const methods = useForm<VolunteerForm>({ resolver: zodResolver(volunteerSchema), defaultValues: { interests: [] } });
  const send = useSend('volunteer', methods);
  const v = methods.getValues();
  return (
    <>
      <Seo path="/get-involved/volunteer" title="Volunteer" description="Volunteer at Brahmin Samaj of Ontario events: picnics, Navratri garba, havan, Diwali dinner and the AGM." />
      <PageHead trail={[{ label: 'Get Involved', to: '/get-involved' }, { label: 'Volunteer' }]} title="Volunteer at a BSO event"
        intro="Set up the garba hall, run the picnic games, help at the havan. Tell us a little about you and which events you would like to help with." />
      <section className="cultural-section" style={{ padding: '72px 0 112px' }}>
        <SectionArtwork scene="volunteer" />
        <div className="wrap split" style={{ alignItems: 'flex-start', gap: '48px 64px' }}>
          <div className="card" style={{ flex: '1.8 1 560px', padding: 'clamp(22px, 4vw, 40px)' }}>
            {send.status === 'sent' ? (
              <Sent title={`Thank you, ${v.name.split(' ')[0]}`} preview={send.preview}>
                <p>A committee member will contact you by {v.pref.toLowerCase()} before the next event you picked.</p>
                <Link className="btn btn-outline" to="/events" style={{ marginTop: 16 }}>See upcoming events</Link>
              </Sent>
            ) : (
              <FormProvider {...methods}>
                <form onSubmit={send.onSubmit} noValidate className="form-grid">
                  <Honeypot />
                  <h2 className="span-all" style={{ fontSize: 32 }}>About you</h2>
                  <TextField name="name" label="Full name" autoComplete="name" />
                  <TextField name="address" label="Address" autoComplete="street-address" hint="Street and city are enough" />
                  <TextField name="phone" label="Phone" type="tel" autoComplete="tel" />
                  <TextField name="email" label="Email" type="email" autoComplete="email" />
                  <RadioGroup name="pref" legend="How should we contact you?" options={['Phone', 'Email']} />
                  <RadioGroup name="member" legend="Are you a paid BSO member?" options={['Yes', 'No']} />
                  <h2 className="span-all" style={{ fontSize: 32, marginTop: 16 }}>Where you’d like to help</h2>
                  <CheckGroup name="interests" legend="Events you are interested in" options={VOLUNTEER_EVENTS} />
                  <TextField name="about" label="About you" multiline span hint="Your skills, languages, or anything you enjoy doing" />
                  <TextField name="why" label="Why would you like to volunteer?" multiline span />
                  <Consent name="consent">I agree to volunteer under the BSO <TermsLink />, including the code of conduct and photo consent. I understand BSO will keep my details only to coordinate volunteers, as set out in the <PrivacyLink />.</Consent>
                  <SubmitRow label="Send volunteer form" busy={methods.formState.isSubmitting} error={send.error} errorCount={Object.keys(methods.formState.errors).length} />
                </form>
              </FormProvider>
            )}
          </div>
          <aside aria-label="Volunteering at BSO" className="stack" style={{ flex: '1 1 300px', gap: 18 }}>
            <Photo alt="Volunteers setting up a BSO picnic" label="Volunteers at the Summer Picnic" style={{ aspectRatio: '4 / 5', borderRadius: 22 }} />
            <p className="muted" style={{ fontSize: 17, padding: '0 6px' }}>Members of all ages volunteer at BSO events, from teens to grandparents.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
