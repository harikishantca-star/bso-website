import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { bundled, type ContentBundle } from './index';
import { loadLive } from '../lib/backend';

const Ctx = createContext<ContentBundle>(bundled);

/** Starts from the content baked into the page, then swaps in live content as soon as it loads. */
export function ContentProvider({ initial = bundled, live = true, children }: { initial?: ContentBundle; live?: boolean; children: ReactNode }) {
  const [content, setContent] = useState(initial);
  useEffect(() => {
    if (!live) return;
    let off = false;
    const refresh = () => loadLive().then((l) => { if (!off) setContent((c) => ({ ...c, ...l })); }).catch(() => { /* keep built-in content */ });
    refresh();
    window.addEventListener('bso-content-changed', refresh);
    window.addEventListener('storage', refresh);
    return () => { off = true; window.removeEventListener('bso-content-changed', refresh); window.removeEventListener('storage', refresh); };
  }, [live]);
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}

export const useContent = () => useContext(Ctx);
