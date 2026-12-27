'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

// A thin promo bar above the header, set in the brand config ("announcement": text, link, label, until).
// It checks the end date in the visitor's browser, so it disappears on time even though pages are cached for 24 hours,
// and a visitor can close it for the rest of their visit.
export default function AnnouncementBar({ text, href, label, until }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (until && Date.now() >= new Date(until).getTime()) return;
    try { if (sessionStorage.getItem('ccp-announcement-closed') === '1') return; } catch {}
    setShow(true);
  }, [until]);

  if (!show) return null;
  return (
    <div className="relative bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 px-10 py-2 text-center text-sm font-bold text-white">
      <span>{text}</span>{' '}
      {href && <Link href={href} className="ml-1 inline-block rounded-full bg-white px-3 py-0.5 text-xs font-black text-purple-700 hover:bg-yellow-200">{label || 'Shop now'}</Link>}
      <button
        type="button"
        aria-label="Close announcement"
        onClick={() => { try { sessionStorage.setItem('ccp-announcement-closed', '1'); } catch {} setShow(false); }}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-white/20"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
