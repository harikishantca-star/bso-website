import { useId, useRef, useState, type ReactNode } from 'react';
import { store } from './store';
import { Icon } from '../components/Icon';

/* ---------- Field specs: each content section is described as data, then rendered here. ---------- */

interface Base { name: string; label: string; hint?: string; required?: boolean; half?: boolean }
export type Field =
  | (Base & { kind: 'text' | 'textarea' | 'url' | 'email' | 'date' | 'time' | 'slug'; placeholder?: string })
  | (Base & { kind: 'number'; prefix?: string })
  | (Base & { kind: 'select'; options: { value: string; label: string }[] })
  | (Base & { kind: 'boolean' })
  | (Base & { kind: 'image'; folder: string })
  | (Base & { kind: 'stringList'; itemLabel: string })
  | (Base & { kind: 'numberList'; itemLabel: string; prefix?: string })
  | (Base & { kind: 'imageList'; folder: string })
  | (Base & { kind: 'object'; fields: Field[] })
  | (Base & { kind: 'list'; fields: Field[]; itemTitle: (v: Obj) => string; itemMeta?: (v: Obj) => string; newItem: () => Obj; addLabel: string; itemThumb?: (v: Obj) => string | undefined })
  | (Base & { kind: 'legalSections' })
  | (Base & { kind: 'heading' });

export type Obj = Record<string, unknown>;
export type Errors = Record<string, string>;
type Path = (string | number)[];
const key = (p: Path) => p.join('.');

export function setIn<T>(root: T, path: Path, value: unknown): T {
  if (!path.length) return value as T;
  const [h, ...rest] = path;
  const src = (root ?? (typeof h === 'number' ? [] : {})) as Obj | unknown[];
  const copy: Obj | unknown[] = Array.isArray(src) ? [...src] : { ...src };
  const next = setIn((copy as Obj)[h as string], rest, value);
  if (next === undefined && !Array.isArray(copy)) delete (copy as Obj)[h as string];
  else (copy as Obj)[h as string] = next;
  return copy as T;
}

const hasErrorUnder = (errors: Errors, p: Path) => Object.keys(errors).some((k) => k === key(p) || k.startsWith(key(p) + '.'));

/* ---------- Small primitives ---------- */

function Label({ id, f, children }: { id: string; f: Base; children?: ReactNode }) {
  return (
    <label htmlFor={id} className="a-label">
      {f.label}{!f.required && <span className="a-opt"> optional</span>}{children}
    </label>
  );
}
function Err({ msg, id }: { msg?: string; id: string }) {
  return msg ? <p className="a-err" id={id}>{msg}</p> : null;
}

function ImageInput({ value, onChange, folder, label }: { value?: string; onChange: (v: string | undefined) => void; folder: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string>();
  const ref = useRef<HTMLInputElement>(null);
  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErr('Choose an image file: JPG, PNG, WebP or SVG'); return; }
    setBusy(true); setErr(undefined);
    try { onChange(await store.upload(file, folder)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); if (ref.current) ref.current.value = ''; }
  };
  return (
    <div className="a-image">
      <div className="a-thumb">{value ? <img src={value} alt="" /> : <span>None yet</span>}</div>
      <div className="a-image-actions">
        <input ref={ref} type="file" accept="image/*" className="a-file" aria-label={`Upload ${label}`} onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="a-btn a-btn-quiet" onClick={() => ref.current?.click()} disabled={busy}>{busy ? 'Uploading…' : `${value ? 'Replace' : 'Upload'} ${label.toLowerCase()}`}</button>
        {value && <button type="button" className="a-btn a-btn-text" onClick={() => onChange(undefined)}>Remove</button>}
        {err && <p className="a-err">{err}</p>}
      </div>
    </div>
  );
}

/* ---------- The renderer ---------- */

interface RenderProps { fields: Field[]; value: Obj; path: Path; onChange: (path: Path, v: unknown) => void; errors: Errors }

export function Fields({ fields, value, path, onChange, errors }: RenderProps) {
  return <div className="a-grid">{fields.map((f) => <FieldView key={f.name} f={f} value={value?.[f.name]} path={[...path, f.name]} onChange={onChange} errors={errors} />)}</div>;
}

function FieldView({ f, value, path, onChange, errors }: { f: Field; value: unknown; path: Path; onChange: RenderProps['onChange']; errors: Errors }) {
  const uid = useId();
  const id = `${uid}-${f.name}`;
  const msg = errors[key(path)];
  const errId = `${id}-err`;
  const cls = `a-field ${f.half ? 'a-half' : ''} ${msg ? 'a-invalid' : ''}`;
  const str = (v: string) => onChange(path, v === '' && !f.required ? undefined : v);
  const hint = f.hint ? <p className="a-hint">{f.hint}</p> : null;
  const common = { id, 'aria-invalid': msg ? true : undefined, 'aria-describedby': msg ? errId : undefined };

  switch (f.kind) {
    case 'text': case 'url': case 'email': case 'date': case 'time': case 'slug':
      return (
        <div className={cls}>
          <Label id={id} f={f} />
          <input {...common} type={f.kind === 'slug' ? 'text' : f.kind} value={(value as string) ?? ''} placeholder={f.placeholder}
            onChange={(e) => str(f.kind === 'slug' ? e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : e.target.value)} />
          {hint}<Err msg={msg} id={errId} />
        </div>
      );
    case 'textarea':
      return (
        <div className={`${cls} a-full`}>
          <Label id={id} f={f} />
          <textarea {...common} rows={4} value={(value as string) ?? ''} onChange={(e) => str(e.target.value)} />
          {hint}<Err msg={msg} id={errId} />
        </div>
      );
    case 'number':
      return (
        <div className={cls}>
          <Label id={id} f={f} />
          <div className="a-affix">{f.prefix && <span>{f.prefix}</span>}
            <input {...common} type="number" inputMode="numeric" value={value === undefined || value === null ? '' : String(value)}
              onChange={(e) => onChange(path, e.target.value === '' ? (f.required ? NaN : undefined) : Number(e.target.value))} />
          </div>
          {hint}<Err msg={msg} id={errId} />
        </div>
      );
    case 'select':
      return (
        <div className={cls}>
          <Label id={id} f={f} />
          <select {...common} value={(value as string) ?? ''} onChange={(e) => onChange(path, e.target.value)}>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hint}<Err msg={msg} id={errId} />
        </div>
      );
    case 'boolean':
      return (
        <div className={`${cls} a-full`}>
          <label className="a-switch">
            <input type="checkbox" checked={!!value} onChange={(e) => onChange(path, e.target.checked)} />
            <span className="a-switch-track" aria-hidden="true" />
            <span><strong>{f.label}</strong>{f.hint && <span className="a-hint"> {f.hint}</span>}</span>
          </label>
        </div>
      );
    case 'image':
      return (
        <div className={`${cls} a-full`}>
          <span className="a-label">{f.label}{!f.required && <span className="a-opt"> optional</span>}</span>
          <ImageInput value={value as string | undefined} onChange={(v) => onChange(path, v)} folder={f.folder} label={f.label} />
          {hint}<Err msg={msg} id={errId} />
        </div>
      );
    case 'stringList': case 'numberList': {
      const list = (value as (string | number)[]) ?? [];
      const num = f.kind === 'numberList';
      return (
        <fieldset className={`${cls} a-full a-fieldset`}>
          <legend className="a-label">{f.label}</legend>
          {hint}
          <ul className="a-mini-list">
            {list.map((v, i) => (
              <li key={i}>
                {num && f.prefix && <span className="a-affix-text">{f.prefix}</span>}
                <input aria-label={`${f.itemLabel} ${i + 1}`} type={num ? 'number' : 'text'} value={String(v ?? '')}
                  className={errors[key([...path, i])] ? 'a-bad' : ''}
                  onChange={(e) => onChange([...path, i], num ? Number(e.target.value) : e.target.value)} />
                <button type="button" className="a-icon-btn" aria-label={`Remove ${f.itemLabel} ${i + 1}`} onClick={() => onChange(path, list.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
              </li>
            ))}
          </ul>
          <button type="button" className="a-btn a-btn-text" onClick={() => onChange(path, [...list, num ? 0 : ''])}>+ Add {f.itemLabel.toLowerCase()}</button>
          <Err msg={msg} id={errId} />
        </fieldset>
      );
    }
    case 'imageList': {
      const list = (value as string[]) ?? [];
      return (
        <fieldset className={`${cls} a-full a-fieldset`}>
          <legend className="a-label">{f.label} <span className="a-opt">{list.length} photo{list.length === 1 ? '' : 's'}</span></legend>
          {hint}
          <ul className="a-photo-grid">
            {list.map((src, i) => (
              <li key={src.slice(-40) + i}>
                <img src={src} alt={`Photo ${i + 1}`} />
                <div className="a-photo-tools">
                  <button type="button" aria-label={`Move photo ${i + 1} earlier`} disabled={i === 0} onClick={() => { const n = [...list]; [n[i - 1], n[i]] = [n[i]!, n[i - 1]!]; onChange(path, n); }}><Icon name="arrowLeft" size={16} /></button>
                  <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(path, list.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
                  <button type="button" aria-label={`Move photo ${i + 1} later`} disabled={i === list.length - 1} onClick={() => { const n = [...list]; [n[i + 1], n[i]] = [n[i]!, n[i + 1]!]; onChange(path, n); }}><Icon name="arrowRight" size={16} /></button>
                </div>
              </li>
            ))}
            <li className="a-photo-add"><MultiUpload folder={f.folder} onAdd={(urls) => onChange(path, [...list, ...urls])} /></li>
          </ul>
        </fieldset>
      );
    }
    case 'object':
      return (
        <fieldset className="a-full a-fieldset a-group">
          <legend className="a-group-title">{f.label}</legend>
          {hint}
          <Fields fields={f.fields} value={(value as Obj) ?? {}} path={path} onChange={onChange} errors={errors} />
        </fieldset>
      );
    case 'list':
      return <ListEditor f={f} value={(value as Obj[]) ?? []} path={path} onChange={onChange} errors={errors} />;
    case 'heading':
      return <h3 className="a-subhead a-full">{f.label}</h3>;
    case 'legalSections':
      return <LegalSections value={(value as [string, string[]][]) ?? []} path={path} onChange={onChange} errors={errors} />;
  }
}

function MultiUpload({ folder, onAdd }: { folder: string; onAdd: (urls: string[]) => void }) {
  const [busy, setBusy] = useState<string>();
  const [err, setErr] = useState<string>();
  const ref = useRef<HTMLInputElement>(null);
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    const urls: string[] = [];
    setErr(undefined);
    for (const [i, file] of [...files].entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try { urls.push(await store.upload(file, folder)); } catch (e) { setErr((e as Error).message); }
    }
    setBusy(undefined); if (ref.current) ref.current.value = '';
    if (urls.length) onAdd(urls);
  };
  return (
    <>
      <input ref={ref} type="file" accept="image/*" multiple className="a-file" aria-label="Upload photos" onChange={(e) => pick(e.target.files)} />
      <button type="button" onClick={() => ref.current?.click()} disabled={!!busy}>{busy ?? '+ Add photos'}</button>
      {err && <p className="a-err">{err}</p>}
    </>
  );
}

function ListEditor({ f, value, path, onChange, errors }: { f: Extract<Field, { kind: 'list' }>; value: Obj[]; path: Path; onChange: RenderProps['onChange']; errors: Errors }) {
  const [open, setOpen] = useState<number | null>(null);
  const [q, setQ] = useState('');
  const move = (i: number, d: number) => {
    const n = [...value]; const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j]!, n[i]!]; onChange(path, n); setOpen(open === i ? j : open);
  };
  const shown = value.map((v, i) => ({ v, i })).filter(({ v }) => !q || (f.itemTitle(v) + ' ' + (f.itemMeta?.(v) ?? '')).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="a-full a-list">
      <div className="a-list-head">
        <span className="a-label">{f.label} <span className="a-opt">{value.length}</span></span>
        {value.length > 6 && <input type="search" placeholder="Filter…" aria-label={`Filter ${f.label.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />}
        <button type="button" className="a-btn a-btn-primary" onClick={() => { onChange(path, [f.newItem(), ...value]); setOpen(0); setQ(''); }}>+ {f.addLabel}</button>
      </div>
      {f.hint && <p className="a-hint">{f.hint}</p>}
      <ol className="a-items">
        {shown.map(({ v, i }) => {
          const p = [...path, i];
          const bad = hasErrorUnder(errors, p);
          const isOpen = open === i || bad;
          const thumb = f.itemThumb?.(v);
          return (
            <li key={i} className={`a-item ${isOpen ? 'is-open' : ''} ${bad ? 'is-bad' : ''}`}>
              <div className="a-item-head">
                <button type="button" className="a-item-toggle" aria-expanded={isOpen} onClick={() => setOpen(open === i ? null : i)}>
                  {f.itemThumb && <span className="a-item-thumb">{thumb ? <img src={thumb} alt="" /> : null}</span>}
                  <span className="a-item-text"><strong>{f.itemTitle(v) || 'Untitled'}</strong>{f.itemMeta && <span>{f.itemMeta(v)}</span>}</span>
                  {bad && <span className="a-badge-bad">Needs a fix</span>}
                </button>
                <div className="a-item-tools">
                  <button type="button" className="a-icon-btn" aria-label="Move up" disabled={i === 0 || !!q} onClick={() => move(i, -1)}><Icon name="arrowUp" size={16} /></button>
                  <button type="button" className="a-icon-btn" aria-label="Move down" disabled={i === value.length - 1 || !!q} onClick={() => move(i, 1)}><Icon name="arrowDown" size={16} /></button>
                  <button type="button" className="a-icon-btn" aria-label="Duplicate" onClick={() => { const n = [...value]; n.splice(i + 1, 0, structuredClone(v)); onChange(path, n); setOpen(i + 1); }}><Icon name="copy" size={16} /></button>
                  <ConfirmDelete label={f.itemTitle(v) || 'this item'} onConfirm={() => { onChange(path, value.filter((_, k) => k !== i)); setOpen(null); }} />
                </div>
              </div>
              {isOpen && <div className="a-item-body"><Fields fields={f.fields} value={v} path={p} onChange={onChange} errors={errors} /></div>}
            </li>
          );
        })}
      </ol>
      {!value.length && <p className="a-empty">Nothing here yet. Use “{f.addLabel}” to add the first one.</p>}
    </div>
  );
}

function ConfirmDelete({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" className="a-icon-btn a-danger" aria-label={`Delete ${label}`} onClick={() => setAsk(true)}><Icon name="trash" size={16} /></button>;
  return (
    <span className="a-confirm" role="group" aria-label={`Delete ${label}?`}>
      Delete?
      <button type="button" className="a-btn a-btn-danger" onClick={() => { setAsk(false); onConfirm(); }}>Delete</button>
      <button type="button" className="a-btn a-btn-text" onClick={() => setAsk(false)}>Keep</button>
    </span>
  );
}

function LegalSections({ value, path, onChange, errors }: { value: [string, string[]][]; path: Path; onChange: RenderProps['onChange']; errors: Errors }) {
  return (
    <div className="a-full a-list">
      <div className="a-list-head"><span className="a-label">Sections <span className="a-opt">{value.length}</span></span>
        <button type="button" className="a-btn a-btn-quiet" onClick={() => onChange(path, [...value, ['New section', ['']]])}>+ Add section</button></div>
      <ol className="a-items">
        {value.map(([title, paras], i) => (
          <li key={i} className="a-item is-open">
            <div className="a-item-body">
              <div className="a-field a-full">
                <label className="a-label" htmlFor={`lg-${key(path)}-${i}`}>Heading</label>
                <input id={`lg-${key(path)}-${i}`} value={title} className={errors[key([...path, i, 0])] ? 'a-bad' : ''} onChange={(e) => onChange([...path, i, 0], e.target.value)} />
              </div>
              {paras.map((p, k) => (
                <div className="a-field a-full" key={k}>
                  <label className="a-label" htmlFor={`lg-${key(path)}-${i}-${k}`}>Paragraph {k + 1}</label>
                  <textarea id={`lg-${key(path)}-${i}-${k}`} rows={3} value={p} onChange={(e) => onChange([...path, i, 1, k], e.target.value)} />
                </div>
              ))}
              <div className="a-row">
                <button type="button" className="a-btn a-btn-text" onClick={() => onChange([...path, i, 1], [...paras, ''])}>+ Paragraph</button>
                {paras.length > 1 && <button type="button" className="a-btn a-btn-text" onClick={() => onChange([...path, i, 1], paras.slice(0, -1))}>Remove last paragraph</button>}
                <ConfirmDelete label={title} onConfirm={() => onChange(path, value.filter((_, k) => k !== i))} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
