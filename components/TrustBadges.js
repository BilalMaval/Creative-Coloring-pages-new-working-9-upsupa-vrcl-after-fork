import { ShieldCheck, Lock, Smile, MegaphoneOff, Zap, Printer, Smartphone, Wallet, CreditCard } from 'lucide-react';

// Trust badges drawn as real seals: a scalloped medallion (gradient, stamp ring, shine) with a folded ribbon banner.
// Every claim here is something the site really does (do not add one that is not true):
//  - SSL: the site is served over HTTPS (Vercel + Cloudflare)
//  - Secure checkout: card details are entered on Stripe's own page and never reach our server
//  - Family friendly: coloring pages and printables made for kids and families (say "made with families in mind", never "kid-approved")
//  - No ads: no ad network or third-party banner/pop-up ads on the site
//  - Instant download / Print at home: PDFs unlock right after checkout (or right away for free pages), US Letter and A4
//  - Apple Pay / Google Pay / Stripe (group "payment"): checkout is Stripe's own page, which offers Apple Pay and Google Pay
//    for card payments on the devices that support them (the site does not limit payment methods, so Stripe's settings decide:
//    if you ever switch a wallet off in the Stripe dashboard, remove its badge here). Drawn with the brand names, not the
//    companies' logos. Only shown on paid products (a "pay with" row on a free download would mislead).
// Plain server component (no JavaScript sent to the browser).
const BADGES = [
  { key: 'ssl', Icon: ShieldCheck, title: 'SSL Secure', text: 'Encrypted, protected connection', from: '#34d399', to: '#047857', ribbon: '#065f46' },
  { key: 'pay', Icon: Lock, title: 'Secure Checkout', text: 'Payments by Stripe, cards never stored here', from: '#60a5fa', to: '#1d4ed8', ribbon: '#1e3a8a' },
  { key: 'family', Icon: Smile, title: 'Family Friendly', text: 'Made with families in mind', from: '#f472b6', to: '#be185d', ribbon: '#9d174d' },
  { key: 'noads', Icon: MegaphoneOff, title: 'No Ads', text: 'No ads, no banner pop-ups, no distractions', from: '#c084fc', to: '#7e22ce', ribbon: '#581c87' },
  { key: 'instant', Icon: Zap, title: 'Instant Download', text: 'Your PDF is ready in seconds', from: '#fbbf24', to: '#d97706', ribbon: '#92400e' },
  { key: 'print', Icon: Printer, title: 'Print at Home', text: 'Letter and A4, print as often as you like', from: '#22d3ee', to: '#0e7490', ribbon: '#155e75' },
  { key: 'applepay', group: 'payment', Icon: Smartphone, title: 'Apple Pay', text: 'Pay with Apple Pay on supported devices', from: '#9ca3af', to: '#111827', ribbon: '#030712' },
  { key: 'googlepay', group: 'payment', Icon: Wallet, title: 'Google Pay', text: 'Pay with Google Pay on supported devices', from: '#a3e635', to: '#4d7c0f', ribbon: '#365314' },
  { key: 'stripe', group: 'payment', Icon: CreditCard, title: 'Powered by Stripe', text: 'Card payments handled by Stripe', from: '#818cf8', to: '#4338ca', ribbon: '#312e81' },
];

// Scalloped (rosette) outline: 20 bumps around a circle, computed once
const SCALLOPS = 20;
const SEAL_PATH = (() => {
  const pts = [];
  const steps = SCALLOPS * 8;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = 47 + 3 * Math.cos(i / 8 * Math.PI * 2);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
})();

function Seal({ badge, size, id }) {
  const { Icon, from, to } = badge;
  return (
    <span className="relative inline-block drop-shadow-md" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
          <radialGradient id={`${id}-s`} cx="0.3" cy="0.22" r="0.6">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={SEAL_PATH} fill={`url(#${id}-g)`} stroke="#fff" strokeWidth="2" />
        <circle cx="50" cy="50" r="37" fill="none" stroke="#fff" strokeWidth="2.2" opacity="0.95" />
        <circle cx="50" cy="50" r="32.5" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="2.2 3" opacity="0.8" />
        <ellipse cx="38" cy="30" rx="22" ry="13" fill={`url(#${id}-s)`} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-white">
        <Icon style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={2.4} className="drop-shadow" aria-hidden="true" />
      </span>
    </span>
  );
}

// variant "strip": seals with ribbon banners, shown above the footer on every page.
// variant "compact": small seals with a caption, for under a buy button (only the keys passed in `only`).
export default function TrustBadges({ variant = 'strip', only, className = '' }) {
  // The default (the strip on every page) never includes the payment badges: they appear only where something is bought
  const items = only ? BADGES.filter((b) => only.includes(b.key)) : BADGES.filter((b) => b.group !== 'payment');

  if (variant === 'compact') {
    const main = items.filter((b) => b.group !== 'payment');
    const payment = items.filter((b) => b.group === 'payment');
    const row = (list, label) => (
      <ul aria-label={label} className="flex flex-wrap items-start justify-center gap-x-1.5 gap-y-2 sm:gap-x-3">
        {list.map((b) => (
          <li key={b.key} className="flex w-16 flex-col items-center text-center sm:w-[4.5rem]">
            <Seal badge={b} size={52} id={`tbc-${b.key}`} />
            <span className="mt-1 text-[11px] font-extrabold leading-tight text-gray-800">{b.title}</span>{' '}
          </li>
        ))}
      </ul>
    );
    return (
      <div className={`pt-1 ${className}`}>
        {main.length > 0 && row(main, 'Why shop with us')}
        {payment.length > 0 && (
          <div className={main.length > 0 ? 'mt-4' : ''}>
            <p className="mb-2 text-center text-[11px] font-black uppercase tracking-wide text-gray-500">Secure payment options</p>
            {row(payment, 'Payment options')}
          </div>
        )}
      </div>
    );
  }

  return (
    <section aria-label="Our promises to you" className={`container mx-auto px-4 pt-12 ${className}`}>
      <h2 className="mb-6 text-center text-xl font-black text-gray-800 md:text-2xl">Safe, Simple &amp; Made for Families</h2>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
        {items.map((b) => (
          <li key={b.key} className="flex flex-col items-center text-center">
            <Seal badge={b} size={92} id={`tbs-${b.key}`} />
            {/* folded ribbon banner overlapping the bottom of the seal */}
            <span
              className="relative -mt-3 inline-flex min-h-[2.6rem] max-w-full items-center justify-center px-7 py-1 text-center text-[11px] font-black uppercase leading-tight tracking-wide text-white shadow-md"
              style={{
                background: `linear-gradient(180deg, ${b.from}, ${b.ribbon})`,
                clipPath: 'polygon(0 0, 100% 0, 93% 50%, 100% 100%, 0 100%, 7% 50%)',
              }}
            >
              {b.title}
            </span>
            {/* a real space between title and caption: without it, text readers join them ("Print at HomeLetter and A4") */}
            {' '}
            <span className="mt-2 max-w-[11rem] text-xs font-medium leading-snug text-gray-600">{b.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
