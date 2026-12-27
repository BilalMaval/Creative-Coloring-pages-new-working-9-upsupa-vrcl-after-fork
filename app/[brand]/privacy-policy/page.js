import Link from 'next/link';
import { generateMetadata as genMeta } from '@/lib/seo';
import { getBrandByKey } from '@/config/brands';
import { POLICY_UPDATED } from '@/lib/policies';
import CookieSettingsLink from '@/components/CookieSettingsLink';

export async function generateMetadata({ params }) {
  const { brand: brandKey } = await params;
  const brand = getBrandByKey(brandKey);

  return genMeta({
    brand,
    title: 'Privacy Policy',
    description: `Privacy policy for ${brand.name}: what information we collect, the services we use (including Google Tag Manager, the Meta Pixel and Stripe), cookies and your choices.`,
    path: '/privacy-policy',
    keywords: 'privacy policy, data protection, cookies, coloring pages privacy'
  });
}

export const revalidate = 86400; // Cache for 24 hours

const H2 = 'text-2xl font-bold mb-4 text-purple-700';
const P = 'text-gray-700 mb-4';
const UL = 'list-disc pl-6 text-gray-700 mb-4';

export default async function PrivacyPolicyPage({ params }) {
  const { brand: brandKey } = await params;
  const brand = getBrandByKey(brandKey);
  const lastUpdated = POLICY_UPDATED;
  const analytics = brand.analytics || {};

  return (
    <div className="bg-gradient-to-b from-blue-50 via-purple-50 to-pink-50 flex-1">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-8 shadow-2xl mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-black text-white mb-2">🔒 Privacy Policy</h1>
            <p className="text-white/80">Last updated: {lastUpdated}</p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl">
            <div className="prose prose-lg max-w-none space-y-8">

              <section>
                <h2 className={H2}>1. Introduction</h2>
                <p className={P}>
                  Welcome to {brand.name} ("we," "our," or "us"). This website is owned and operated by Color Craft Studio LLC, a Montana
                  limited liability company. This policy explains what information we collect, why, which other services receive it, and the
                  choices you have. It covers visitors to this website, customers who buy printables, and people who subscribe to our emails.
                </p>
              </section>

              <section>
                <h2 className={H2}>2. Information we collect</h2>
                <h3 className="text-xl font-semibold mb-2">Information you give us:</h3>
                <ul className={UL}>
                  <li><strong>Contact form:</strong> your name, email address and message</li>
                  <li><strong>Newsletter and offers:</strong> your email address (and name, if you give it) when you subscribe or claim an offer</li>
                  <li><strong>Orders:</strong> your name and email address, the products you bought and the order total. Your card or wallet details are entered on Stripe&apos;s payment page and are never seen or stored by us.</li>
                  <li><strong>Reviews:</strong> the name you choose to show, an optional email address, your rating and your comment. Reviews are public; your email address is not.</li>
                </ul>
                <h3 className="text-xl font-semibold mb-2">Information collected automatically:</h3>
                <ul className={UL}>
                  <li><strong>Technical data:</strong> your IP address, browser type and the pages you request. We use IP addresses to limit abuse (for example repeated checkout or coupon attempts) and our hosting and security providers keep ordinary server logs.</li>
                  <li><strong>Cookies and similar technologies:</strong> see section 4.</li>
                </ul>
              </section>

              <section>
                <h2 className={H2}>3. How we use your information</h2>
                <ul className={UL}>
                  <li><strong>Deliver your order:</strong> process payment through Stripe, unlock your downloads and send your order confirmation</li>
                  <li><strong>Reply to you:</strong> answer messages sent through the contact form</li>
                  <li><strong>Newsletter:</strong> send updates and offers, only if you subscribed. Every email has an unsubscribe link.</li>
                  <li><strong>Keep the site working and secure:</strong> prevent abuse and fix errors</li>
                  <li><strong>Understand and promote the site:</strong> measure visits, and measure and improve our advertising, using the analytics and advertising tools in section 4 (where you have allowed them)</li>
                </ul>
                <p className={P}>
                  If you are in the UK, the European Economic Area or Switzerland, our legal bases are: performing our contract with you (orders),
                  our legitimate interests (running and securing the site, answering you), and your consent (analytics and advertising cookies, and
                  marketing emails).
                </p>
              </section>

              <section id="cookies">
                <h2 className={H2}>4. Cookies, analytics and advertising</h2>
                <p className={P}>These are the technologies this website uses:</p>
                <ul className={UL}>
                  <li>
                    <strong>Essential (always on):</strong> your shopping cart and your cookie choice are stored in your browser&apos;s local storage. A
                    sign-in cookie is set only for people who log in (such as site administrators). The site does not work properly without these.
                  </li>
                  {analytics.gtmId && (
                    <li>
                      <strong>Google Tag Manager (analytics and measurement):</strong> a tool from Google that loads the measurement tags we configure.
                      Those tags can set cookies and send your IP address and browsing activity on this site to Google and other measurement providers.
                    </li>
                  )}
                  {analytics.metaPixelId && (
                    <li>
                      <strong>Meta Pixel (advertising):</strong> a tool from Meta (Facebook and Instagram) that tells us how people use the site so we can
                      measure and improve our ads and show them to people who visited. It records page views, product views, searches, adding to
                      cart, starting checkout, purchases (product, value and currency), newsletter sign-ups and contact form submissions. We do not
                      send your name or email address to Meta, but Meta&apos;s own cookies can collect your IP address and browser information and link
                      it to your Meta account if you have one.
                    </li>
                  )}
                </ul>
                <p className={P}>
                  <strong>Your choice.</strong> If you are in the UK, the European Economic Area or Switzerland, analytics and advertising tools stay
                  switched off until you click Accept on our cookie notice. Visitors elsewhere can switch them off at any time. In every region you can
                  change your mind whenever you like: <CookieSettingsLink className="text-purple-600 hover:underline font-bold" />. You can also block cookies in your browser settings,
                  and manage Meta ads in your Meta account&apos;s ad preferences.
                </p>
                <p className={P}>
                  We do not use advertising networks that display third-party ads on our pages.
                </p>
              </section>

              <section>
                <h2 className={H2}>5. Who we share information with</h2>
                <p className={P}>
                  We do not sell your personal information for money. We share it only with the companies that help us run the site, who may use it
                  only to provide their service to us (and, for Google and Meta, as described in section 4):
                </p>
                <ul className={UL}>
                  <li><strong>Stripe</strong> processes payments and sends payment receipts</li>
                  <li><strong>Brevo</strong> sends our order, contact and newsletter emails</li>
                  <li><strong>Supabase</strong> hosts our database (orders, subscribers, reviews, product data)</li>
                  <li><strong>Vercel</strong> hosts the website, and <strong>Cloudflare</strong> provides our network protection, speed (CDN) and file storage</li>
                  {analytics.gtmId && <li><strong>Google</strong> (Tag Manager and measurement tags)</li>}
                  {analytics.metaPixelId && <li><strong>Meta Platforms</strong> (Meta Pixel)</li>}
                  <li>Authorities or advisers, only when the law requires it or to protect our legal rights</li>
                </ul>
                <p className={P}>
                  Some of these providers are in the United States or other countries outside your own. Where the law requires it, they rely on
                  approved safeguards for transfers of personal data. Some US state laws describe advertising measurement tools such as the Meta
                  Pixel as &quot;sharing&quot; or &quot;targeted advertising&quot;; you can switch them off using the cookie settings link above.
                </p>
              </section>

              <section>
                <h2 className={H2}>6. How long we keep information</h2>
                <ul className={UL}>
                  <li><strong>Contact form messages:</strong> until your inquiry is resolved</li>
                  <li><strong>Newsletter subscriptions:</strong> until you unsubscribe</li>
                  <li><strong>Orders:</strong> for the period required by tax and accounting laws</li>
                  <li><strong>Reviews:</strong> until you ask us to remove them or we remove them</li>
                </ul>
              </section>

              <section>
                <h2 className={H2}>7. Your rights</h2>
                <p className={P}>Depending on where you live, you may have the right to:</p>
                <ul className={UL}>
                  <li><strong>Access</strong> the personal information we hold about you</li>
                  <li><strong>Correct</strong> inaccurate information</li>
                  <li><strong>Delete</strong> your personal information</li>
                  <li><strong>Object</strong> to or restrict how we use it, and <strong>withdraw consent</strong> at any time</li>
                  <li><strong>Receive a copy</strong> of your data in a portable format</li>
                  <li><strong>Complain</strong> to your local data protection authority</li>
                </ul>
                <p className={P}>
                  To use any of these rights, contact us using the details below. We will not treat you differently for using them.
                </p>
              </section>

              <section>
                <h2 className={H2}>8. Security</h2>
                <p className={P}>
                  We use encrypted connections (HTTPS) and keep payment details out of our systems by using Stripe. No method of transmission over the
                  Internet is completely secure, so we cannot guarantee absolute security.
                </p>
              </section>

              <section>
                <h2 className={H2}>9. Children&apos;s privacy</h2>
                <p className={P}>
                  Our coloring pages are made for families, but our website, shop and newsletter are directed at parents, teachers and other adults.
                  We do not knowingly collect personal information from children under 13. If you believe a child has given us personal
                  information, please contact us and we will delete it.
                </p>
              </section>

              <section>
                <h2 className={H2}>10. Changes to this policy</h2>
                <p className={P}>
                  We may update this policy from time to time. We will post the new version on this page and change the &quot;Last updated&quot; date above.
                </p>
              </section>

              <section>
                <h2 className={H2}>11. Contact us</h2>
                <p className={P}>
                  If you have any questions about this policy or want to use your rights, please contact us:
                </p>
                <ul className={UL}>
                  <li>Through our <Link href="/contact" className="text-purple-600 hover:underline font-bold">Contact Form</Link></li>
                  <li>Email: {brand.contact.email}</li>
                  {brand.contact.phone && <li>Phone: {brand.contact.phone}</li>}
                  {brand.contact.address && <li>Address: {brand.contact.address}</li>}
                </ul>
              </section>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
