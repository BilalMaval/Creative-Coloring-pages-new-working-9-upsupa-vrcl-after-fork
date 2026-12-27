'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { ensureFbq, flushPixelBuffer, pixelPageView } from '@/lib/metaPixel';

// Loads the Meta Pixel once for the whole site (it lives in the brand layout, so it is never reloaded between pages) and sends
// PageView on the first page and on every client-side route change.
//
// - No inline script: only a <Script src> to Meta, so it works with a strict Content-Security-Policy (see docs/meta-pixel.md).
// - Cookie banner: with requireConsent the pixel starts in "revoked" mode (Meta then sends nothing and sets no cookies) and
//   switches on when your banner calls  window.ccpMetaConsent(true)  or fires a "ccp:consent" event ({ detail: { marketing: true } }).
// - Loaded after the page is interactive (afterInteractive), so it does not slow the first paint.
export default function MetaPixel({ pixelId, requireConsent = false }) {
  const pathname = usePathname();
  const started = useRef(false);
  // With a cookie notice (requireConsent) Meta's own script is not even downloaded until the visitor is allowed to be tracked:
  // events are queued by a tiny stub in the meantime and sent when the script loads. Declined / not-yet-asked visitors never contact Meta.
  const [libOn, setLibOn] = useState(!requireConsent);

  // Start once: create the queue, set consent, init
  useEffect(() => {
    if (!pixelId || started.current) return undefined;
    started.current = true;
    const fbq = ensureFbq();

    let granted = !requireConsent;
    if (requireConsent) {
      try { granted = localStorage.getItem('ccp-consent-marketing') === 'granted'; } catch {}
      fbq('consent', granted ? 'grant' : 'revoke');
      if (granted) setLibOn(true);
    }
    fbq('init', pixelId);
    window.__ccpPixelId = pixelId;

    // persist=false is used for visitors who are allowed by default (nothing is saved as a "choice" for them)
    const setConsent = (ok, persist = true) => {
      if (persist) { try { localStorage.setItem('ccp-consent-marketing', ok ? 'granted' : 'denied'); } catch {} }
      ensureFbq()('consent', ok ? 'grant' : 'revoke');
      if (ok) setLibOn(true);
    };
    window.ccpMetaConsent = (ok) => setConsent(ok, true);
    const onEvent = (e) => { if (e?.detail && typeof e.detail.marketing === 'boolean') setConsent(e.detail.marketing, e.detail.persist !== false); };
    window.addEventListener('ccp:consent', onEvent);

    flushPixelBuffer();
    return () => window.removeEventListener('ccp:consent', onEvent);
  }, [pixelId, requireConsent]);

  // PageView: once on load and again whenever the path changes (declared after the start effect, so init always comes first)
  useEffect(() => {
    if (!pixelId || !started.current) return;
    pixelPageView();
  }, [pixelId, pathname]);

  if (!pixelId || !libOn) return null;
  return <Script id="meta-pixel-lib" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />;
}
