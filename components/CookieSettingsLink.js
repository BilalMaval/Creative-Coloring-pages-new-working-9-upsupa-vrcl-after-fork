'use client';

// A text button that re-opens the cookie notice so a visitor can change their choice at any time (footer and privacy policy).
export default function CookieSettingsLink({ className = '', children = 'Cookie settings' }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('ccp:open-consent'))}>
      {children}
    </button>
  );
}
