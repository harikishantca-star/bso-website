export type FormName = 'contact' | 'volunteer' | 'registration';

const ids: Record<FormName, string | undefined> = {
  contact: import.meta.env.VITE_FORMSPREE_CONTACT,
  volunteer: import.meta.env.VITE_FORMSPREE_VOLUNTEER,
  registration: import.meta.env.VITE_FORMSPREE_REGISTRATION,
};

export type SubmitResult = { ok: true; preview: boolean } | { ok: false; message: string };

/**
 * Delivers a form to info@brahminsamajontario.org through Formspree.
 * Without a configured form ID (local dev, preview builds) nothing is sent and the
 * result says so, so the page never claims a message went out when it did not.
 */
export async function submitForm(form: FormName, data: Record<string, unknown>): Promise<SubmitResult> {
  if (data.website) return { ok: true, preview: false }; // honeypot filled: quietly drop
  const id = ids[form];
  if (!id) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, preview: true };
  }
  try {
    const res = await fetch(`https://formspree.io/f/${id}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, _subject: `BSO website: ${form} form` }),
    });
    if (!res.ok) return { ok: false, message: 'We could not send this. Please try again, or email info@brahminsamajontario.org.' };
    return { ok: true, preview: false };
  } catch {
    return { ok: false, message: 'You seem to be offline. Check your connection and try again.' };
  }
}
