interface Props {
  src?: string;
  alt: string;
  /** What the committee should supply here; shown until a real photo is uploaded. */
  label: string;
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
}

/** A content photo, or a labelled placeholder until the real photo is added in the CMS. */
export function Photo({ src, alt, label, dark, className = '', style, eager }: Props) {
  if (src) {
    return (
      <img src={src} alt={alt} className={`photo ${className}`} style={style}
        loading={eager ? 'eager' : 'lazy'} decoding="async" />
    );
  }
  return (
    <div role="img" aria-label={alt} className={`ph ${dark ? 'ph--dark' : ''} ${className}`} style={style}>
      <span>Photo placeholder<br />{label}</span>
    </div>
  );
}
