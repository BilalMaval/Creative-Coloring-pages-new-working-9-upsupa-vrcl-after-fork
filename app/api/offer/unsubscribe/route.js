import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { brandFromHost, isMissingOfferTable, looksLikeToken, rateLimited, clientIp, sameOrigin } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

// POST only (see the confirm route). Unsubscribing twice is harmless.
export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'Cross-origin request blocked');
  if (rateLimited(`offer-unsub:${clientIp(request)}`, 30, 10 * 60 * 1000)) return fail(429, 'Too many attempts. Please try again later.');

  let token;
  try { token = (await request.json())?.token; } catch { return fail(400, 'Invalid request'); }
  if (!looksLikeToken(token)) return fail(404, 'This link is not valid.');

  try {
    const rows = await prisma.$queryRawUnsafe(
      `UPDATE offer_subscribers
         SET status = 'unsubscribed', unsubscribed_at = COALESCE(unsubscribed_at, now())
       WHERE token = $1 RETURNING id::text AS id`, token
    );
    if (!rows[0]) return fail(404, 'This link is not valid.');
    return NextResponse.json({ success: true, brandName: brandFromHost(request.headers.get('host')).name });
  } catch (err) {
    if (isMissingOfferTable(err)) return fail(404, 'This link is not valid.');
    console.error('Offer unsubscribe error:', String(err?.message).slice(0, 200));
    return fail(500, 'Something went wrong. Please try again.');
  }
}
