import { NextResponse } from 'next/server';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import prisma from '@/lib/prisma';
import { getR2Client, R2_BUCKET } from '@/lib/r2Client';
import { keyFromPath } from '@/lib/downloadAccess';
import { getProduct, productProblem, isMissingOfferTable, looksLikeToken, rateLimited, clientIp, sameOrigin } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_DOWNLOADS = 20; // per subscriber
const MIME = { pdf: 'application/pdf', zip: 'application/zip', epub: 'application/epub+zip', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

// The free gift is streamed through this server: the storage address is never sent to the browser.
// POST only; accepts JSON or a plain form post (the gift page uses a form so the browser saves the file itself).
export async function POST(request) {
  if (!sameOrigin(request)) return fail(403, 'Cross-origin request blocked');
  if (rateLimited(`offer-dl:${clientIp(request)}`, 15, 10 * 60 * 1000)) return fail(429, 'Too many downloads. Please try again later.');

  let token;
  try {
    const type = request.headers.get('content-type') || '';
    token = type.includes('application/json') ? (await request.json())?.token : (await request.formData()).get('token');
  } catch { return fail(400, 'Invalid request'); }
  if (!looksLikeToken(token)) return fail(404, 'This link is not valid.');

  try {
    const sub = (await prisma.$queryRawUnsafe(
      'SELECT id::text AS id, status, reward_type, reward_product_id, download_count FROM offer_subscribers WHERE token = $1', token
    ))[0];
    // Same answer for "no such token", "not confirmed yet" and "gift is a coupon": nothing is revealed
    if (!sub || sub.status !== 'confirmed' || sub.reward_type !== 'product') return fail(404, 'This link is not valid.');
    if (sub.download_count >= MAX_DOWNLOADS) return fail(429, 'The download limit for this gift has been reached. Please contact us if you need help.');

    const product = await getProduct(sub.reward_product_id);
    if (productProblem(product)) return fail(404, 'Sorry, this gift is no longer available.');

    const key = keyFromPath(product.pdf_path);
    const ext = String(product.pdf_path).split('.').pop()?.toLowerCase() || 'pdf';
    let object;
    try {
      object = await getR2Client().send(new GetObjectCommand({ Bucket: R2_BUCKET(), Key: key }));
    } catch (err) {
      console.error('Offer download: storage error', err?.name);
      return fail(502, 'The file could not be fetched right now. Please try again in a moment.');
    }

    await prisma.$executeRawUnsafe('UPDATE offer_subscribers SET download_count = download_count + 1 WHERE id = $1::uuid', sub.id);

    const name = (String(product.title).replace(/[^A-Za-z0-9._ -]+/g, '_').trim().slice(0, 80) || 'free-gift') + '.' + ext;
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    };
    if (object.ContentLength) headers['Content-Length'] = String(object.ContentLength);
    return new Response(object.Body.transformToWebStream(), { status: 200, headers });
  } catch (err) {
    if (isMissingOfferTable(err)) return fail(404, 'This link is not valid.');
    console.error('Offer download error:', String(err?.message).slice(0, 200));
    return fail(500, 'Something went wrong. Please try again.');
  }
}
