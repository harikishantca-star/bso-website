import { useState, type ReactNode } from 'react';
import { useFormContext, type FieldError, type FieldValues, type UseFormReturn } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { submitForm, type FormName } from '../lib/submit';
import { Icon } from './Icon';

function errorOf(errors: Record<string, unknown>, name: string): string | undefined {
  const e = errors[name] as FieldError | undefined;
  return e?.message;
}

function ErrorText({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={id} className="err"><Icon name="alert" size={18} stroke={2.4} />{msg}</p> : null;
}

interface TextProps { name: string; label: string; type?: string; autoComplete?: string; hint?: string; span?: boolean; optional?: boolean; multiline?: boolean; inputMode?: 'numeric' | 'tel' | 'email' }

export function TextField({ name, label, type = 'text', autoComplete, hint, span, optional, multiline, inputMode }: TextProps) {
  const { register, formState: { errors } } = useFormContext();
  const msg = errorOf(errors, name);
  const id = `f-${name}`;
  const describedBy = [hint ? `${id}-hint` : '', msg ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  const common = { id, 'aria-invalid': msg ? true : undefined, 'aria-describedby': describedBy, ...register(name) };
  return (
    <div className={`field ${span ? 'span-all' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span className="opt"> (optional)</span>}</label>
      {multiline ? <textarea rows={5} {...common} /> : <input type={type} autoComplete={autoComplete} inputMode={inputMode} {...common} />}
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      <ErrorText id={`${id}-err`} msg={msg} />
    </div>
  );
}

export function SelectField({ name, label, options, span }: { name: string; label: string; options: { value: string; label: string }[]; span?: boolean }) {
  const { register, formState: { errors } } = useFormContext();
  const msg = errorOf(errors, name);
  const id = `f-${name}`;
  return (
    <div className={`field ${span ? 'span-all' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} aria-invalid={msg ? true : undefined} aria-describedby={msg ? `${id}-err` : undefined} {...register(name)}>
        <option value="">Choose…</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ErrorText id={`${id}-err`} msg={msg} />
    </div>
  );
}

export function RadioGroup({ name, legend, options, span }: { name: string; legend: string; options: readonly string[]; span?: boolean }) {
  const { register, formState: { errors } } = useFormContext();
  const msg = errorOf(errors, name);
  return (
    <fieldset className={`field ${span ? 'span-all' : ''}`} aria-describedby={msg ? `f-${name}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="choices">
        {options.map((o) => <label key={o} className="choice"><input type="radio" value={o} {...register(name)} />{o}</label>)}
      </div>
      <ErrorText id={`f-${name}-err`} msg={msg} />
    </fieldset>
  );
}

export function CheckGroup({ name, legend, options }: { name: string; legend: string; options: readonly string[] }) {
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const msg = errorOf(errors, name);
  const picked = (watch(name) as string[] | undefined) ?? [];
  const all = picked.length === options.length;
  return (
    <fieldset className="field span-all" aria-describedby={msg ? `f-${name}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="choices choices--grid">
        <label className="choice choice--all">
          <input type="checkbox" checked={all} onChange={() => setValue(name, all ? [] : [...options], { shouldValidate: true })} />Select all
        </label>
        {options.map((o) => <label key={o} className="choice"><input type="checkbox" value={o} {...register(name)} />{o}</label>)}
      </div>
      <ErrorText id={`f-${name}-err`} msg={msg} />
    </fieldset>
  );
}

export function Consent({ name, children }: { name: string; children: ReactNode }) {
  const { register, formState: { errors } } = useFormContext();
  const msg = errorOf(errors, name);
  return (
    <div className="field span-all">
      <label className="choice consent"><input type="checkbox" aria-describedby={msg ? `f-${name}-err` : undefined} {...register(name)} /><span>{children}</span></label>
      <ErrorText id={`f-${name}-err`} msg={msg} />
    </div>
  );
}

export function Honeypot() {
  const { register } = useFormContext();
  return <div className="honeypot" aria-hidden="true"><label htmlFor="f-website">Leave this empty</label><input id="f-website" tabIndex={-1} autoComplete="off" {...register('website')} /></div>;
}

/** Shared submit flow: validates, sends, then swaps the form for a confirmation only after a real send. */
export function useSend<T extends FieldValues>(form: FormName, methods: UseFormReturn<T>) {
  const [state, setState] = useState<{ status: 'idle' | 'sent'; preview?: boolean; error?: string }>({ status: 'idle' });
  const onSubmit = methods.handleSubmit(async (data) => {
    setState({ status: 'idle' });
    const r = await submitForm(form, data as Record<string, unknown>);
    if (r.ok) setState({ status: 'sent', preview: r.preview });
    else setState({ status: 'idle', error: r.message });
  }, () => {
    const first = document.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby] input');
    first?.focus();
  });
  return { ...state, onSubmit, reset: () => setState({ status: 'idle' }) };
}

export function SubmitRow({ label, error, busy, errorCount }: { label: string; error?: string; busy: boolean; errorCount: number }) {
  return (
    <div className="span-all row" style={{ alignItems: 'center', gap: 16, marginTop: 8 }}>
      <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : label}</button>
      {errorCount > 0 && <p role="alert" style={{ fontWeight: 700, color: 'var(--color-error)' }}>{errorCount === 1 ? '1 answer' : `${errorCount} answers`} to fix before sending.</p>}
      {error && <p role="alert" style={{ fontWeight: 700, color: 'var(--color-error)' }}>{error}</p>}
    </div>
  );
}

export function Sent({ title, children, preview }: { title: string; children: ReactNode; preview?: boolean }) {
  return (
    <div role="status" className="stack" style={{ alignItems: 'flex-start' }}>
      <h2>{title}</h2>
      <div className="lede">{children}</div>
      {preview && <p className="pending">Preview site: the form service is not connected yet, so nothing was emailed.</p>}
    </div>
  );
}

export const TermsLink = () => <Link to="/website-disclaimer">Website Disclaimer and Terms</Link>;
export const PrivacyLink = () => <Link to="/privacy-policy">Privacy policy</Link>;
