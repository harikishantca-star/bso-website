type Plausible = (event: string, opts?: { props?: Record<string, string> }) => void;

/** Sends a custom event to Plausible when it is configured; does nothing otherwise. */
export function track(event: string, props?: Record<string, string>): void {
  const w = window as unknown as { plausible?: Plausible };
  w.plausible?.(event, props ? { props } : undefined);
}
