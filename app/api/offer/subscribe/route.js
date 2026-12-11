import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import {
  brandFromHost, brandKeyOf, getSettings, checkReward, resolveReward, normalizeEmail, newToken,
  rateLimited, clientIp, sameOrigin, confirmUrl, unsubscribeUrl, isMissingOfferTable,
} from '@/lib/offer';
import { sendOfferConfirmationEmail, sendOfferRewardEmail } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// The answer is the same whether the address is new, waiting, confirmed or unsubscribed
const CHECK_EMAIL = { success: true, message: 'Almost there! Check your email and click the confirmation link.' };
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

async function sendConfirmation({ brand, host, sub, settings }) {
  try {
    await sendOfferConfirmationEmail({
      email: sub.email, confirmUrl: confirmUrl(brand, sub.token), unsubscribeUrl: unsubscribeUrl(brand, sub.token),
      headline: settings.headline, brandDomain: host,
    });
  } catch (err) { console.error('Offer confirmation email failed:', err?.message); }
}

export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'Cross-origin request blocked');
  if (rateLimited(`offer-sub:${clientIp(request)}`, 5, 10 * 60 * 1000)) return fail(429, 'Too many attempts. Please wait a few minutes and try again.');

  let body;
  try { body = await request.json(); } catch { return fail(400, 'Invalid request'); }
  if (!body || typeof body !== 'object') return fail(400, 'Invalid request');

  // Honeypot: real visitors never see or fill this field, so a value means a bot. Pretend it worked.
  if (typeof body.website === 'string' && body.website.trim() !== '') return NextResponse.json(CHECK_EMAIL);

  const email = normalizeEmail(body.email);
  if (!email) return fail(400, 'Please enter a valid email address.');
  if (body.consent !== true) return fail(400, 'Please tick the box to agree to receive our emails.');

  const host = request.headers.get('host') || '';
  const brand = brandFromHost(host);
  const brandKey = brandKeyOf(brand);

  try {
    const settings = await getSettings(brandKey);
    const reward = settings.enabled ? await checkReward(settings) : { ok: false };
    if (!settings.enabled || !reward.ok) return fail(404, 'This offer is not available right now.');

    const burst = await prisma.$queryRawUnsafe(
      "SELECT count(*)::int AS n FROM offer_subscribers WHERE brand_key = $1 AND created_at > now() - interval '10 minutes'", brandKey
    );
    const existing = (await prisma.$queryRawUnsafe(
      'SELECT id::text AS id, email, status, token, reward_type, reward_product_id, reward_coupon_id, reward_coupon_code FROM offer_subscribers WHERE brand_key = $1 AND email = $2',
      brandKey, email
    ))[0];

    if (!existing) {
      if ((burst[0]?.n || 0) >= 60) return fail(429, 'We are very busy right now. Please try again in a few minutes.');
      const token = newToken();
      const couponCode = settings.rewardType === 'coupon' ? reward.coupon.code : null;
      const rows = await prisma.$queryRawUnsafe(
        `INSERT INTO offer_subscribers (brand_key, email, token, reward_type, reward_product_id, reward_coupon_id, reward_coupon_code, last_email_at, email_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, now(), 1)
         ON CONFLICT (brand_key, email) DO NOTHING
         RETURNING id::text AS id`,
        brandKey, email, token, settings.rewardType, settings.rewardProductId, settings.rewardCouponId, couponCode
      );
      if (rows[0]) await sendConfirmation({ brand, host, sub: { email, token }, settings });
      return NextResponse.json(CHECK_EMAIL);
    }

    // Already known. At most one email per address every 2 minutes (the UPDATE is the atomic check).
    const throttled = `last_email_at IS NULL OR last_email_at < now() - interval '2 minutes'`;

    if (existing.status === 'unsubscribed') {
      // They signed up again on purpose: ask for confirmation again with a fresh private link
      const token = newToken();
      const rows = await prisma.$queryRawUnsafe(
        `UPDATE offer_subscribers SET status = 'pending', token = $2, consent_at = now(), unsubscribed_at = NULL,
           last_email_at = now(), email_count = email_count + 1
         WHERE id = $1::uuid AND status = 'unsubscribed' AND (${throttled}) RETURNING id::text AS id`,
        existing.id, token
      );
      if (rows[0]) await sendConfirmation({ brand, host, sub: { email, token }, settings });
    } else if (existing.status === 'pending') {
      const rows = await prisma.$queryRawUnsafe(
        `UPDATE offer_subscribers SET last_email_at = now(), email_count = email_count + 1
         WHERE id = $1::uuid AND (${throttled}) RETURNING id::text AS id`, existing.id
      );
      if (rows[0]) await sendConfirmation({ brand, host, sub: existing, settings });
    } else {
      // Confirmed: send their reward again (the same gift they were promised at sign-up)
      const rows = await prisma.$queryRawUnsafe(
        `UPDATE offer_subscribers SET last_email_at = now(), email_count = email_count + 1
         WHERE id = $1::uuid AND (${throttled}) RETURNING id::text AS id`, existing.id
      );
      if (rows[0]) {
        const r = await resolveReward(existing);
        if (r.available) {
          try {
            await sendOfferRewardEmail({
              email, reward: r, giftUrl: confirmUrl(brand, existing.token),
              unsubscribeUrl: unsubscribeUrl(brand, existing.token), brandDomain: host,
            });
          } catch (err) { console.error('Offer reward email failed:', err?.message); }
        }
      }
    }
    return NextResponse.json(CHECK_EMAIL);
  } catch (err) {
    if (isMissingOfferTable(err)) return fail(404, 'This offer is not available right now.');
    console.error('Offer subscribe error:', String(err?.message).slice(0, 200));
    return fail(500, 'Something went wrong. Please try again.');
  }
}
