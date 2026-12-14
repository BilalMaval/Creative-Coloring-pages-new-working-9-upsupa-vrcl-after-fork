import { Facebook, Instagram } from 'lucide-react';

// Round icon links to the brand's Facebook and Instagram pages (set in config/brands/<brand>.js -> socialLinks).
// Renders nothing when neither is set. `tone="light"` is for use on dark/colored backgrounds.
export default function SocialLinks({ links, tone = 'dark', className = '' }) {
  const items = [
    { key: 'facebook', href: links?.facebook, label: 'Follow us on Facebook', Icon: Facebook, bg: 'bg-blue-600 hover:bg-blue-700 text-white' },
    { key: 'instagram', href: links?.instagram, label: 'Follow us on Instagram', Icon: Instagram, bg: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white' },
  ].filter((i) => i.href);
  if (items.length === 0) return null;

  const light = tone === 'light';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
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
