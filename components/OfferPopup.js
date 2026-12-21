'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { pixelTrack } from '@/lib/metaPixel';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gift, X, Mail, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useBrand } from '@/components/BrandProvider';

// Pages where the offer must never appear (shopping flow, accounts, admin and the offer's own pages)
const HIDDEN_PATHS = /^\/(cart|checkout|account|login|admin|offer)(\/|$)/;
const CLOSED_KEY = 'offer_closed_at';
const DONE_KEY = 'offer_signed_up';
const QUIET_MS = 7 * 24 * 60 * 60 * 1000; // after it is closed, stay quiet for 7 days

const read = (k) => { try { return window.localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { window.localStorage.setItem(k, v); } catch {} };

// Corner card (bottom sheet on phones) that offers a free gift for confirming an email address.
// What the gift is stays on the server: this component only shows the wording the admin set.
export default function OfferPopup() {
  const brand = useBrand();
  const pathname = usePathname() || '/';
  const hidden = HIDDEN_PATHS.test(pathname);

  const [offer, setOffer] = useState(null);       // wording from /api/offer, or null when off
  const [open, setOpen] = useState(false);
  const [showPill, setShowPill] = useState(false);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [honey, setHoney] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);   // { type: 'ok' | 'error', text }
  const [sent, setSent] = useState(false);

  const inputRef = useRef(null);
  const pillRef = useRef(null);
  const autoShown = useRef(false);
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;

  // Load the wording once, a moment after the page is ready (it is cached by the CDN)
  useEffect(() => {
    if (read(DONE_KEY)) return undefined;
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/offer');
        const data = await res.json();
        if (!cancelled && data?.enabled) setOffer(data);
      } catch {}
    }, 1200);
    return () => { cancelled = true; clearTimeout(t); };
  }, []);

  const quiet = () => {
    const closedAt = Number(read(CLOSED_KEY));
    return closedAt && Date.now() - closedAt < QUIET_MS;
  };

  // Decide how to show it: the small button if it was closed recently, otherwise open it after the delay
  // (or when a desktop visitor is about to leave the page).
  useEffect(() => {
    if (!offer || read(DONE_KEY)) return undefined;
    if (quiet()) { setShowPill(true); return undefined; }

    const openCard = () => {
      if (autoShown.current || hiddenRef.current || read(DONE_KEY)) return;
      autoShown.current = true;
      setOpen(true);
    };
    const timer = setTimeout(openCard, Math.max(0, offer.delaySeconds) * 1000);
    const desktop = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const onLeave = (e) => { if (!e.relatedTarget && e.clientY <= 0) openCard(); };
    if (desktop) document.addEventListener('mouseout', onLeave);
    return () => { clearTimeout(timer); document.removeEventListener('mouseout', onLeave); };
  }, [offer]);

  const close = useCallback(() => {
    setOpen(false);
    write(CLOSED_KEY, String(Date.now()));
    if (!read(DONE_KEY)) {
      setShowPill(true);
      setTimeout(() => pillRef.current?.focus(), 0);
    }
  }, []);

  // Escape closes; focus moves into the card when it opens
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const f = requestAnimationFrame(() => inputRef.current?.focus());
    return () => { document.removeEventListener('keydown', onKey); cancelAnimationFrame(f); };
  }, [open, close]);

  // Moving to a hidden page closes the card without counting as "closed by the visitor"
  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);
    if (!consent) { setMessage({ type: 'error', text: 'Please tick the box to agree to receive our emails.' }); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/offer/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent: true, website: honey }),
      });
      const data = await res.json();
      if (data.success) {
        pixelTrack('Lead', { content_name: 'offer_popup' });
        setSent(true);
        setMessage({ type: 'ok', text: data.message });
        write(DONE_KEY, '1');
        setShowPill(false);
      } else {
        setMessage({ type: 'error', text: data.error || 'Something went wrong. Please try again.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Something went wrong. Please check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  if (!offer || hidden) return null;

  return (
    <>
      {showPill && !open && (
        <button
          ref={pillRef}
          type="button"
          onClick={() => { setOpen(true); setShowPill(false); }}
          className="fixed z-40 bottom-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-2 text-sm font-bold text-white shadow-lg hover:from-purple-600 hover:to-pink-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
          aria-label="Open the free gift offer"
        >
          <Gift className="h-5 w-5" aria-hidden="true" />
          <span>Free gift</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="offer-title"
          className="fixed z-40 inset-x-0 bottom-0 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[360px] max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border-2 border-purple-300 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
        >
          <button
            type="button"
            onClick={close}
            className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {sent ? (
            <div className="py-4 text-center">
              <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-500" aria-hidden="true" />
              <h2 id="offer-title" className="text-xl font-black text-gray-800">Check your email</h2>
              <p className="mt-2 text-gray-600" role="status">{message?.text}</p>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="mt-4 min-h-[44px]">Close</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <div className="flex items-center gap-2 pr-10">
                <Gift className="h-6 w-6 shrink-0 text-purple-500" aria-hidden="true" />
                <h2 id="offer-title" className="text-xl font-black leading-tight text-gray-800">{offer.headline}</h2>
              </div>
              {offer.description && <p className="mt-2 text-sm text-gray-600">{offer.description}</p>}

              <div className="mt-4">
                <label htmlFor="offer-email" className="mb-1 block text-sm font-bold text-gray-700">Email address</label>
                <Input
                  id="offer-email"
                  ref={inputRef}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[44px] text-base"
                />
              </div>

              {/* Honeypot: invisible to people, tempting to bots */}
              <div style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }} aria-hidden="true">
                <label htmlFor="offer-website">Website</label>
                <input id="offer-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} />
              </div>

              <label htmlFor="offer-consent" className="mt-3 flex min-h-[44px] cursor-pointer items-start gap-3 text-xs text-gray-600">
                <input
                  id="offer-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-6 w-6 shrink-0 accent-purple-600"
                />
                <span>
                  I agree to receive emails from {brand?.name || 'this site'} and can unsubscribe at any time. See our{' '}
                  <Link href="/privacy-policy" className="underline font-bold text-purple-700" target="_blank">Privacy Policy</Link>.
                </span>
              </label>

              {message?.type === 'error' && <p className="mt-2 text-sm font-bold text-red-600" role="alert">{message.text}</p>}

              <Button type="submit" disabled={busy} className="mt-3 min-h-[44px] w-full bg-gradient-to-r from-purple-500 to-pink-500 font-black text-white hover:from-purple-600 hover:to-pink-600">
                <Mail className="mr-2 h-5 w-5" aria-hidden="true" />
                {busy ? 'Sending...' : offer.buttonText}
              </Button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
