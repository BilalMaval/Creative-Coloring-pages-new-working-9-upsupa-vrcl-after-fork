import Link from 'next/link';
import { generateMetadata as genMeta } from '@/lib/seo';
import { getBrandByKey } from '@/config/brands';
import { REFUND_WINDOW_DAYS, POLICY_UPDATED } from '@/lib/policies';

export async function generateMetadata({ params }) {
  const { brand: brandKey } = await params;
  const brand = getBrandByKey(brandKey);

  return genMeta({
    brand,
    title: 'Refund Policy',
    description: `Refund policy for ${brand.name}: when we refund digital printables, how to ask, and what to expect. Refunds within ${REFUND_WINDOW_DAYS} days for faulty or misdescribed files.`,
    path: '/refund-policy',
    keywords: 'refund policy, digital products refund, printable refund'
  });
}

export const revalidate = 86400;

export default async function RefundPolicyPage({ params }) {
  const { brand: brandKey } = await params;
  const brand = getBrandByKey(brandKey);

  return (
    <div className="bg-gradient-to-b from-blue-50 via-purple-50 to-pink-50 flex-1">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-3xl p-8 shadow-2xl mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">↩️ Refund Policy</h1>
            <p className="text-white/80">Last updated: {POLICY_UPDATED}</p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="prose prose-lg max-w-none space-y-8">

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">In short</h2>
                <p className="text-gray-700 mb-4">
                  If a file you bought is faulty, or is not what the product page described, tell us within {REFUND_WINDOW_DAYS} days of
                  your purchase and we will fix it or refund you. This is the one refund policy for every product and bundle on {brand.name}.
                  The same wording appears in our <Link href="/terms-of-service" className="text-purple-600 hover:underline font-bold">Terms of Service</Link> and
                  under the buy button on every product page.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">1. Free downloads</h2>
                <p className="text-gray-700 mb-4">
                  Free pages cost nothing, so there is nothing to refund. If a free file will not open or print, contact us and we will fix it.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">2. Paid products and bundles</h2>
                <p className="text-gray-700 mb-4">
                  Our paid products are digital files that you can download immediately after payment. Because a digital file cannot be
                  returned once it has been delivered, we do not refund purchases only because you changed your mind.
                </p>
                <p className="text-gray-700 mb-4">We will refund your purchase, in full, if you contact us within {REFUND_WINDOW_DAYS} days of buying and:</p>
                <ul className="list-disc pl-6 text-gray-700 mb-4">
                  <li><strong>The files are faulty:</strong> you cannot download or open them, or they will not print properly, and we are unable to fix the problem</li>
                  <li><strong>The product is not as described:</strong> what you received is significantly different from the product page or its preview</li>
                  <li><strong>You bought the same product twice by mistake</strong></li>
                </ul>
                <p className="text-gray-700 mb-4">
                  For a bundle, the same rules apply to the bundle as a whole.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">3. What is not covered</h2>
                <ul className="list-disc pl-6 text-gray-700 mb-4">
                  <li>Change of mind, or a product you no longer need</li>
                  <li>Problems caused by your printer, ink or paper when the file itself is fine (we will still help you fix the print settings)</li>
                  <li>Requests made more than {REFUND_WINDOW_DAYS} days after purchase</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">4. How to ask for a refund</h2>
                <ol className="list-decimal pl-6 text-gray-700 mb-4">
                  <li>Use our <Link href="/contact" className="text-purple-600 hover:underline font-bold">contact form</Link> or email {brand.contact.email}</li>
                  <li>Give the email address you used to buy, the product name, and a short description of the problem. A screenshot helps.</li>
                  <li>We will reply, try to fix the file first if that is what you want, and refund you if it cannot be fixed</li>
                </ol>
                <p className="text-gray-700 mb-4">
                  Refunds go back to the original payment method through our payment provider, Stripe. How long your bank takes to show the
                  money is outside our control.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">5. Your legal rights</h2>
                <p className="text-gray-700 mb-4">
                  Nothing in this policy limits any rights you have under the consumer laws of the place where you live.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-4 text-green-700">6. Questions</h2>
                <p className="text-gray-700 mb-4">
                  Contact us through the <Link href="/contact" className="text-purple-600 hover:underline font-bold">contact form</Link> or at {brand.contact.email}.
                </p>
              </section>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
