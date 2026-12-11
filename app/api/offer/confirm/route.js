import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { brandFromHost, resolveReward, isMissingOfferTable, looksLikeToken, rateLimited, clientIp, sameOrigin, confirmUrl, unsubscribeUrl } from '@/lib/offer';
import { sendOfferRewardEmail } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

// POST only: the confirmation page asks the visitor to press a button, so mail scanners that merely open the
// link change nothing. Confirming twice is harmless; it also lets a confirmed person see their gift again.
export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'Cross-origin request blocked');
  if (rateLimited(`offer-confirm:${clientIp(request)}`, 30, 10 * 60 * 1000)) return fail(429, 'Too many attempts. Please try again later.');

  let token;
  try { token = (await request.json())?.token; } catch { return fail(400, 'Invalid request'); }
  if (!looksLikeToken(token)) return fail(404, 'This link is not valid.');

  try {
    const host = request.headers.get('host') || '';
    const brand = brandFromHost(host);

    const updated = await prisma.$queryRawUnsafe(
      `UPDATE offer_subscribers SET status = 'confirmed', confirmed_at = now()
       WHERE token = $1 AND status = 'pending'
       RETURNING id::text AS id, email, status, token, reward_type, reward_product_id, reward_coupon_id`, token
    );
    let sub = updated[0];
    const justConfirmed = !!sub;
    if (!sub) {
      sub = (await prisma.$queryRawUnsafe(
        'SELECT id::text AS id, email, status, token, reward_type, reward_product_id, reward_coupon_id FROM offer_subscribers WHERE token = $1', token
      ))[0];
    }
    if (!sub || sub.status === 'unsubscribed') return fail(404, 'This link is no longer valid.');

    const reward = await resolveReward(sub);

    if (justConfirmed && reward.available) {
      try {
        await sendOfferRewardEmail({
          email: sub.email, reward, giftUrl: confirmUrl(brand, sub.token),
          unsubscribeUrl: unsubscribeUrl(brand, sub.token), brandDomain: host,
        });
        await prisma.$executeRawUnsafe('UPDATE offer_subscribers SET last_email_at = now(), email_count = email_count + 1 WHERE id = $1::uuid', sub.id);
      } catch (err) { console.error('Offer reward email failed:', err?.message); }
    }

    // The coupon code is shown here only, after confirmation. Nothing about the storage location is returned.
    return NextResponse.json({ success: true, status: 'confirmed', justConfirmed, brandName: brand.name, reward });
  } catch (err) {
    if (isMissingOfferTable(err)) return fail(404, 'This link is not valid.');
    console.error('Offer confirm error:', String(err?.message).slice(0, 200));
    return fail(500, 'Something went wrong. Please try again.');
  }
}
