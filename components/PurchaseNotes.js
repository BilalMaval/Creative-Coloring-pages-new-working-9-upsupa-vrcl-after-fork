import Link from 'next/link';
import { LICENSE_LINE, REFUND_LINE } from '@/lib/policies';

// The small print buyers look for next to a buy button: what they may do with the file, how refunds work, how they pay.
// One source of wording (lib/policies.js) so product pages, bundles and checkout always say the same thing.
// Plain server component (no JavaScript sent to the browser).
//   paid: show the refund and payment lines too (free downloads only need the license line)
export default function PurchaseNotes({ paid = false, className = '' }) {
  return (
    <div className={`space-y-1 text-center text-xs font-medium leading-snug text-gray-600 ${className}`}>
      <p>{LICENSE_LINE}</p>
      {paid && (
        <>
          <p>
            {REFUND_LINE}{' '}
            <Link href="/refund-policy" className="font-bold text-purple-700 underline">Refund policy</Link>
          </p>
          <p>Secure checkout by Stripe. Pay by card; Apple Pay and Google Pay are offered where available.</p>
        </>
      )}
    </div>
  );
}
