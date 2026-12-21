import { Facebook, Instagram } from 'lucide-react';

// lucide has no TikTok or Pinterest icons, so they are drawn here (same shapes the footer uses)
const TikTokIcon = (props) => (
  <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0011.14-4.02v-6.95a8.16 8.16 0 004.65 1.46v-3.4a4.84 4.84 0 01-1.2-.5z" />
  </svg>
);
const PinterestIcon = (props) => (
  <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.690 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.350-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
  </svg>
);

// Round icon links to the brand's Facebook, Instagram, Pinterest and TikTok pages (set in config/brands/<brand>.js -> socialLinks).
// Only the ones that are set are shown; renders nothing when none is set. `tone="light"` is for use on dark/colored backgrounds.
export default function SocialLinks({ links, tone = 'dark', className = '' }) {
  const items = [
    { key: 'facebook', href: links?.facebook, label: 'Follow us on Facebook', Icon: Facebook, bg: 'bg-blue-600 hover:bg-blue-700 text-white' },
    { key: 'instagram', href: links?.instagram, label: 'Follow us on Instagram', Icon: Instagram, bg: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white' },
    { key: 'pinterest', href: links?.pinterest, label: 'Follow us on Pinterest', Icon: PinterestIcon, bg: 'bg-red-600 hover:bg-red-700 text-white' },
    { key: 'tiktok', href: links?.tiktok, label: 'Follow us on TikTok', Icon: TikTokIcon, bg: 'bg-black hover:bg-gray-800 text-white' },
  ].filter((i) => i.href);
  if (items.length === 0) return null;

  const light = tone === 'light';
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      {items.map(({ key, href, label, Icon, bg }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer me"
          aria-label={`${label} (opens in a new tab)`}
          title={label}
          className={`flex h-11 w-11 items-center justify-center rounded-full shadow-md transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${light ? 'bg-white text-purple-600 hover:bg-purple-50 focus-visible:outline-white' : `${bg} focus-visible:outline-purple-700`}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
