'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// Cookie notice + the gate for analytics and advertising tools.
//
//  - Google Tag Manager / Google Analytics are added to the page ONLY here, and only when allowed.
//  - The Meta Pixel (components/MetaPixel.js) is always started in "revoked" mode and is switched on through the
//    "ccp:consent" event this component sends.
//
// Who is asked: visitors in the UK, EU/EEA and Switzerland, and anyone whose country cannot be told (see /api/consent-region).
// Everyone else has the tools on by default (nothing is stored as a "choice" for them) and can switch them off from the
// footer "Cookie settings" link. A real click on Accept / Decline is remembered in this browser.
const CHOICE_KEY = 'ccp-consent-marketing'; // 'granted' | 'denied' (shared with MetaPixel)
const REGION_KEY = 'ccp-consent-region';    // { requires: boolean, t: ms } cached for a day
const REGION_TTL = 24 * 60 * 60 * 1000;

function loadGtm(id) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

function loadGa(id) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', id);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

const send = (marketing, persist) =>
  window.dispatchEvent(new CustomEvent('ccp:consent', { detail: { marketing, persist } }));

export default function ConsentManager({ gtmId, gaId }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState('checking'); // checking | on | off | ask
  const tagsLoaded = useRef(false);

  const loadTags = useCallback(() => {
    if (tagsLoaded.current) return;
    tagsLoaded.current = true;
    if (gtmId) loadGtm(gtmId);
    if (gaId) loadGa(gaId);
  }, [gtmId, gaId]);

  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem(CHOICE_KEY); } catch {}

    if (stored === 'granted') { setState('on'); loadTags(); }
    else if (stored === 'denied') { setState('off'); }
    else {
      // No choice made yet: find out whether this visitor has to be asked first
      const decide = (requires) => {
        if (requires) { setState('ask'); setOpen(true); }
        else { setState('on'); setTimeout(() => send(true, false), 0); loadTags(); } // allowed by default; not saved as a choice
      };
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem(REGION_KEY) || 'null'); } catch {}
      if (cached && Date.now() - cached.t < REGION_TTL) decide(!!cached.requires);
      else {
        const test = location.hostname === 'localhost' ? new URLSearchParams(location.search).get('ccpcountry') : null; // developer testing only
        fetch(`/api/consent-region${test ? `?country=${encodeURIComponent(test)}` : ''}`, { cache: 'no-store' })
          .then((r) => r.json())
          .then((j) => {
            if (!test) { try { localStorage.setItem(REGION_KEY, JSON.stringify({ requires: !!j.requires, t: Date.now() })); } catch {} }
            decide(!!j.requires);
          })
          .catch(() => decide(true)); // cannot tell: ask
      }
    }

    const reopen = () => setOpen(true);
    window.addEventListener('ccp:open-consent', reopen);
    return () => window.removeEventListener('ccp:open-consent', reopen);
  }, [loadTags]);

  const choose = (ok) => {
    try { localStorage.setItem(CHOICE_KEY, ok ? 'granted' : 'denied'); } catch {}
    send(ok, true);
    setOpen(false);
    if (ok) { setState('on'); loadTags(); }
    else {
      setState('off');
      // Tools that were already loaded in this visit cannot be unloaded; reload so they are gone
      if (tagsLoaded.current) window.location.reload();
    }
  };

  if (!open) return null;

  const ask = state === 'ask';
  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie settings"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 md:p-4"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border-2 border-purple-300 bg-white p-4 md:p-5 shadow-2xl">
        <p className="font-black text-gray-800 mb-1">🍪 {ask ? 'Your cookie choice' : 'Cookie settings'}</p>
        <p className="text-sm text-gray-700 mb-3">
          {ask
            ? 'Your cart and basic features always work. With your OK we also use Google Tag Manager and the Meta Pixel to measure visits and our ads.'
            : `Analytics and advertising tools (Google Tag Manager and the Meta Pixel) are currently ${state === 'off' ? 'OFF' : 'ON'}. You can change this at any time.`}{' '}
          <Link href="/privacy-policy#cookies" className="font-bold text-purple-700 underline">Privacy policy</Link>
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => choose(true)} className="rounded-full bg-purple-600 px-5 py-2 text-sm font-black text-white hover:bg-purple-700">
            Accept
          </button>
          <button type="button" onClick={() => choose(false)} className="rounded-full border-2 border-gray-400 bg-white px-5 py-2 text-sm font-black text-gray-800 hover:bg-gray-100">
            Decline
          </button>
          {!ask && (
            <button type="button" onClick={() => setOpen(false)} className="ml-auto px-3 py-2 text-sm font-bold text-gray-500 hover:text-gray-800">
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
