import { NextResponse } from 'next/server';

// Tells the cookie notice whether this visitor must be asked before analytics / advertising tools load.
// Pages are cached and shared by everyone, so the visitor's country cannot be decided while the page is built; the browser
// asks this tiny endpoint once instead (and remembers the answer for a day).
//
// Country comes from Cloudflare, which sits in front of the site (the CF-IPCountry header). Fail safe: if the country is
// unknown (no header, Tor, unrecognised), the visitor is ASKED.
export const dynamic = 'force-dynamic';

// UK, the 27 EU countries, the other EEA countries (Iceland, Liechtenstein, Norway) and Switzerland
const ASK_FIRST = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT',
  'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]);

export async function GET(request) {
  const h = request.headers;
  let country = (h.get('cf-ipcountry') || '').toUpperCase();
  // Only trust Vercel's own header when the request did not come through Cloudflare (otherwise it would be Cloudflare's address)
  if (!country && !h.get('cf-ray')) country = (h.get('x-vercel-ip-country') || '').toUpperCase();

  // Testing aid, honoured only on a developer's own computer: /api/consent-region?country=GB
  const host = (h.get('host') || '').split(':')[0];
  if (host === 'localhost' || host === '127.0.0.1') {
    const forced = new URL(request.url).searchParams.get('country');
    if (forced) country = forced.toUpperCase();
  }

  const known = /^[A-Z]{2}$/.test(country) && country !== 'XX' && country !== 'T1';
  return NextResponse.json(
    { country: known ? country : null, requires: !known || ASK_FIRST.has(country) },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
