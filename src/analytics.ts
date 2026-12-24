/**
 * First-party privacy-respecting pageview beacon.
 * Modeled after sureshot-archive:
 * - No cookies, no visitor IDs in localStorage, no third-party trackers.
 * - Respects DNT / Global Privacy Control.
 * - Sends only path, referrer hostname, optional utm_source, and UI locale.
 */
export function sendPageview(path: string, locale: 'zh' | 'en'): void {
  try {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return;

    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true) return;

    let referrer = '(direct)';
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        referrer = refUrl.host === window.location.host ? '(internal)' : refUrl.hostname.toLowerCase();
      } catch {
        referrer = '(direct)';
      }
    }

    let utmSource = '';
    try {
      const sp = new URLSearchParams(window.location.search);
      utmSource = (sp.get('utm_source') || '').trim().toLowerCase().slice(0, 64);
    } catch {
      utmSource = '';
    }

    const body = JSON.stringify({
      path: path.startsWith('/') ? path : `/${path}`,
      referrer,
      locale,
      ...(utmSource ? { utmSource } : {}),
    });

    void fetch('/api/analytics/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      /* Never block gameplay on analytics */
    });
  } catch {
    /* ignore */
  }
}
