import { ShieldCheck, Lock, Smile, MegaphoneOff, Zap, Printer } from 'lucide-react';

// Trust badges. Every claim here is something the site really does (do not add one that is not true):
//  - SSL: the site is served over HTTPS (Vercel + Cloudflare)
//  - Secure checkout: card details are entered on Stripe's own page and never reach our server
//  - Family friendly: coloring pages and printables made for kids and families
//  - No ads: no ad network or third-party banner/pop-up ads on the site
//  - Instant download / Print at home: PDFs unlock right after checkout (or right away for free pages), US Letter and A4
// Plain server component (no JavaScript sent to the browser).
const BADGES = [
  { key: 'ssl', Icon: ShieldCheck, title: 'SSL Secure', text: 'Encrypted, protected connection', grad: 'from-emerald-400 to-green-600', ring: 'border-green-400' },
  { key: 'pay', Icon: Lock, title: 'Secure Checkout', text: 'Payments by Stripe, cards never stored here', grad: 'from-blue-400 to-indigo-600', ring: 'border-blue-400' },
  { key: 'family', Icon: Smile, title: 'Family Friendly', text: 'Safe, kid-approved fun for all ages', grad: 'from-pink-400 to-rose-600', ring: 'border-pink-400' },
  { key: 'noads', Icon: MegaphoneOff, title: 'No Ads', text: 'No ads, no banner pop-ups, no distractions', grad: 'from-purple-400 to-fuchsia-600', ring: 'border-purple-400' },
  { key: 'instant', Icon: Zap, title: 'Instant Download', text: 'Your PDF is ready in seconds', grad: 'from-yellow-400 to-orange-500', ring: 'border-yellow-400' },
  { key: 'print', Icon: Printer, title: 'Print at Home', text: 'Letter and A4, print as often as you like', grad: 'from-cyan-400 to-sky-600', ring: 'border-cyan-400' },
];

// variant "strip": big badges row shown above the footer on every page.
// variant "compact": small pills for next to a buy button (only the keys you pass in `only`).
export default function TrustBadges({ variant = 'strip', only, className = '' }) {
  const items = only ? BADGES.filter((b) => only.includes(b.key)) : BADGES;

  if (variant === 'compact') {
    return (
      <ul aria-label="Why shop with us" className={`grid grid-cols-2 gap-2 ${className}`}>
        {items.map(({ key, Icon, title, grad }) => (
          <li key={key} className="flex items-center gap-2 rounded-xl border-2 border-gray-100 bg-white px-2.5 py-2 shadow-sm">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${grad} text-white`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-extrabold leading-tight text-gray-800">{title}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-label="Our promises to you" className={`container mx-auto px-4 pt-12 ${className}`}>
      <h2 className="mb-5 text-center text-xl font-black text-gray-800 md:text-2xl">Safe, Simple &amp; Made for Families</h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
        {items.map(({ key, Icon, title, text, grad, ring }) => (
          <li key={key} className={`flex flex-col items-center rounded-3xl border-4 ${ring} bg-white p-4 text-center shadow-lg transition-transform hover:-translate-y-1`}>
            <span className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${grad} text-white shadow-md`}>
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="text-sm font-black text-gray-900">{title}</span>
            <span className="mt-1 text-xs font-medium leading-snug text-gray-600">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
