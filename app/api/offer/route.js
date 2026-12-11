import { NextResponse } from 'next/server';
import { brandFromHost, brandKeyOf, getSettings, checkReward } from '@/lib/offer';

export const runtime = 'nodejs';

// Public: the popup's wording only. It never says what the reward is, and it answers "off" when the offer is
// switched off, cannot be delivered, or the database tables have not been created yet.
// Cached by the CDN (per website) so this is not a function call for every page view.
const CACHE = { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600' };

export async function GET(request) {
  try {
    const brand = brandFromHost(request.headers.get('host'));
    const s = await getSettings(brandKeyOf(brand));
    if (!s.enabled) return NextResponse.json({ enabled: false }, { headers: CACHE });
    const reward = await checkReward(s);
    if (!reward.ok) return NextResponse.json({ enabled: false }, { headers: CACHE });
    return NextResponse.json(
      { enabled: true, headline: s.headline, description: s.description, buttonText: s.buttonText, delaySeconds: s.delaySeconds },
      { headers: CACHE }
    );
  } catch {
    // Missing tables or a database hiccup: the popup simply stays hidden
    return NextResponse.json({ enabled: false }, { headers: { 'Cache-Control': 'public, s-maxage=30' } });
  }
}
