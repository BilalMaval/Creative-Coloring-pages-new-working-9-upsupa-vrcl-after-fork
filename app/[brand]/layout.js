import ReactDOM from 'react-dom';
import { notFound } from 'next/navigation';
import { getBrandByKey, getBrandKeys, getSiteUrl, toClientBrand } from '@/config/brands';
import { BrandProvider } from '@/components/BrandProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import NavigationProgress from '@/components/NavigationProgress';
import OfferPopup from '@/components/OfferPopup';
import MetaPixel from '@/components/MetaPixel';
import ConsentManager from '@/components/ConsentManager';
import AnnouncementBar from '@/components/AnnouncementBar';
import TrustBadges from '@/components/TrustBadges';

// Middleware rewrites each domain to /<brandKey>/..., so every brand gets its own cached pages.
// Unknown brand keys 404 in the layout below (dynamicParams must stay on for nested routes).
export function generateStaticParams() {
  return getBrandKeys().map((brand) => ({ brand }));
}

export async function generateMetadata({ params }) {
  const { brand: key } = await params;
  const brand = getBrandByKey(key);
  if (!brand) return {};

  return {
    title: brand.seo.defaultTitle,
    description: brand.description,
    keywords: brand.keywords,
    authors: [{ name: brand.name, url: getSiteUrl(brand) }],
    other: {
      author: brand.name,
      ...(brand.seo.pinterestVerify ? { 'p:domain_verify': brand.seo.pinterestVerify } : {}),
    },
    icons: {
      icon: brand.favicon,
      apple: brand.appleIcon || brand.favicon,
    },
    openGraph: {
      title: brand.seo.defaultTitle,
      description: brand.description,
      images: [brand.seo.ogImage],
      siteName: brand.name,
    },
  };
}

export default async function BrandLayout({ children, params }) {
  const { brand: key } = await params;
  const brand = getBrandByKey(key);
  if (!brand) notFound();

  // Open the image-CDN connection early so the first product image isn't delayed by DNS+TLS
  try { ReactDOM.preconnect(new URL(process.env.R2_PUBLIC_URL || brand.logo).origin); } catch {}

  return (
    <div className={`flex flex-col min-h-screen bg-gradient-to-b ${brand.colors.gradient}`}>
      {/* Analytics and advertising tools. Nothing here loads before the cookie logic in <ConsentManager> allows it:
          the Meta Pixel starts "revoked" and Google Tag Manager / Analytics are added by ConsentManager only when allowed
          (visitors in the UK, EU/EEA and Switzerland, and anyone whose country is unknown, are asked first).
          The no-JavaScript fallbacks (GTM iframe, pixel image) are deliberately gone: they would run without consent. */}
      {brand.analytics?.metaPixelId && <MetaPixel pixelId={brand.analytics.metaPixelId} requireConsent />}
      {(brand.analytics?.gtmId || brand.analytics?.gaId || brand.analytics?.metaPixelId) && (
        <ConsentManager gtmId={brand.analytics.gtmId || ''} gaId={brand.analytics.gaId || ''} />
      )}

      <BrandProvider brand={toClientBrand(brand)}>
        <NavigationProgress />
        {brand.announcement && <AnnouncementBar {...brand.announcement} />}
        <Header />
        <main className="flex-1 flex flex-col min-h-[calc(100vh-80px)]">
          {children}
        </main>
        <TrustBadges />
        <Footer />
        <OfferPopup />
      </BrandProvider>
    </div>
  );
}
