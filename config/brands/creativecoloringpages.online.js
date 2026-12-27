// Brand configuration for creativecoloringpages.online
// Environment variables should be prefixed with CCP_

const brand = {
  // Brand identifier (used for env var prefix)
  id: 'CCP',
  domain: 'creativecoloringpages.online',
  name: 'Creative Coloring Pages',
  shortName: 'CCP',
  tagline: 'Fun for Kids & Families!',
  description: 'Download and print free coloring pages, mandalas, and printable activities for kids and adults. New designs added regularly!',
  keywords: 'coloring pages, printable coloring pages, mandalas, free printables, coloring sheets, kids coloring, adult coloring, mandala designs',
  
  // Branding
  logo: 'https://cdn.creativecoloringpages.online/brand/ccp-logo.png',
  // 320px WebP for header/footer/hero, served from this site's own domain (public/brand/) so the first paint
  // needs no extra connection to another host. The full-size logo stays on the CDN for OG images and schema.
  logoSmall: '/brand/ccp-logo-320.webp',
  favicon: 'https://cdn.creativecoloringpages.online/brand/ccp-icon-64.png',
  appleIcon: 'https://cdn.creativecoloringpages.online/brand/ccp-icon-180.png',
  
  // Colors (Tailwind class names)
  colors: {
    primary: 'purple',
    secondary: 'pink',
    accent: 'blue',
    headerBorder: 'yellow-400',
    gradient: 'from-blue-50 via-purple-50 to-pink-50'
  },
  
  // Contact Information
  contact: {
    email: 'admin@creativecoloringpages.online',
    supportEmail: 'admin@creativecoloringpages.online',
    phone: '+1 (902) 707-8554',
    address: '1001 S Main St Ste 500, Kalispell, MT 59901'
  },
  
  // Social Media Links
  socialLinks: {
    facebook: 'https://www.facebook.com/creativecoloringpages',
    instagram: 'https://www.instagram.com/crea.tivecoloringpages/',
    tiktok: '', // https://tiktok.com/@creativecoloringpages does not exist (checked 2026-12-22); add the real account URL here and it shows everywhere
    pinterest: 'https://www.pinterest.com/creativecoloring_pages/',
    twitter: '',
    youtube: ''
  },
  
  // Thin promo bar above the header. Remove this block (or let "until" pass) and it disappears.
  // "until" is the end of January 31, 2027 in US Eastern time (midnight = 05:00 UTC on February 1).
  announcement: {
    text: 'New Year bundles for families, from $29.',
    href: '/bundles',
    label: 'See the bundles',
    until: '2027-02-01T05:00:00Z',
  },

  // Analytics (hardcoded - these are public anyway)
  analytics: {
    gtmId: 'GTM-KGTWF7HK',
    gaId: '',
    // Meta (Facebook) Pixel, installed directly in the site code (not through GTM). Leave '' for no pixel.
    metaPixelId: '1809314533515254',
    // true = the pixel stays off until a cookie banner says yes (see docs/meta-pixel.md)
    metaPixelRequireConsent: false,
  },

  // Environment variable keys (actual values loaded at runtime)
  // These define WHICH env vars to read for this brand
  envKeys: {
    // Payment
    stripePublicKey: 'CCP_STRIPE_PUBLIC_KEY',
    stripeSecretKey: 'CCP_STRIPE_SECRET_KEY',
    stripeWebhookSecret: 'CCP_STRIPE_WEBHOOK_SECRET',
    paypalClientId: 'CCP_PAYPAL_CLIENT_ID',
    paypalSecret: 'CCP_PAYPAL_SECRET',
    
    // Email Service
    brevoApiKey: 'CCP_BREVO_API_KEY',
  },
  
  // Static values (not from env)
  payment: {
    currency: 'USD'
  },
  
  // Email Service Configuration (static parts)
  emailService: {
    provider: 'brevo',
    senderEmail: 'alisafyan1122@gmail.com',
    senderName: 'Creative Coloring Pages',
    replyToEmail: 'sufyan.afzalk@gmail.com',
    replyToName: 'Support',
    contactRecipients: ['sufyan.afzalk@gmail.com', 'admin@creativecoloringpages.online']
  },
  
  // SEO & Meta
  seo: {
    titleTemplate: '%s | Creative Coloring Pages',
    defaultTitle: 'Free Printable Coloring Pages & Mandalas',
    pinterestVerify: 'cec57036f897cd1954e89b997411ade0',
    ogImage: 'https://cdn.creativecoloringpages.online/brand/ccp-logo.png'
  }
};

export default brand;
