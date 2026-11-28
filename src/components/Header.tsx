import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from './Icon';
import { NAV } from './nav';
import { track } from '../lib/analytics';
import { useContent } from '../content/ContentContext';
import { cad } from '../lib/price';

import s from './Header.module.css';

export function Logo() {
  const [failed, setFailed] = useState(false);
  // Drop the real logo at public/logo.png; the initials stand in until then.
  return failed ? <span className={s.logoFallback} aria-hidden="true">BSO</span>
    : <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className={s.logo} onError={() => setFailed(true)} width={52} height={52} />;
}

export function Header() {
  const { pricing } = useContent();
  const fromPrice = cad(Math.min(...pricing.memberships.map((t) => t.priceCad)));
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const { pathname, hash } = useLocation();

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname, hash]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const section = (to: string) => to !== '/' && pathname.startsWith(to);

  return (
    <header className={s.header}>
      <div className={s.bar}>
        <Link to="/" className={s.brand} aria-label="Brahmin Samaj of Ontario, home">
          <Logo />
          <span className={s.name}><strong>Brahmin Samaj of Ontario</strong><span>Since 1971 · Greater Toronto Area</span></span>
        </Link>

        <nav ref={navRef} aria-label="Main" className={s.nav}>
          <ul className={s.list}>
            {NAV.map((item) => item.children ? (
              <li key={item.label} className={`${s.item} ${open === item.label ? s.open : ''}`}>
                <button type="button" className={`${s.link} ${section(item.to) ? s.active : ''}`} aria-expanded={open === item.label}
                  aria-controls={`menu-${item.to}`} onClick={() => setOpen(open === item.label ? null : item.label)}>
                  {item.label}<Icon name="chevronDown" size={14} stroke={2.4} className={s.chev} />
                </button>
                {open === item.label && (
                  <ul id={`menu-${item.to}`} className={s.menu}>
                    {item.children.map((c) => <li key={c.to}><NavLink to={c.to} end>{c.label}</NavLink></li>)}
                  </ul>
                )}
              </li>
            ) : (
              <li key={item.label} className={s.item}>
                <NavLink to={item.to} end className={({ isActive }) => `${s.link} ${isActive ? s.active : ''}`}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <Link to="/get-involved/memberships" className={`btn btn-primary ${s.join}`} onClick={() => track('Become a Member', { from: 'header' })}>Become a Member</Link>

        <button type="button" className={s.burger} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(!mobile)}>
          <Icon name={mobile ? 'close' : 'menu'} size={18} stroke={2.4} />{mobile ? 'Close' : 'Menu'}
        </button>
      </div>

      {mobile && (
        <nav id="mobile-menu" aria-label="Main" className={s.mobile}>
          {NAV.map((item) => item.children ? (
            <details key={item.label} open={section(item.to)}>
              <summary>{item.label}<Icon name="chevronDown" size={20} stroke={2.4} className={s.chev} /></summary>
              <ul>{item.children.map((c) => <li key={c.to}><Link to={c.to}>{c.label}</Link></li>)}</ul>
            </details>
          ) : <Link key={item.label} to={item.to}>{item.label}</Link>)}
          <div className={s.mobileJoin}><Link to="/get-involved/memberships" className="btn btn-primary">Become a Member · from {fromPrice}</Link></div>
        </nav>
      )}
    </header>
  );
}
