// Subscriber offer (server-only): popup settings, double opt-in sign-ups and the reward.
// Tables: offer_settings, offer_subscribers (see supabase-subscriber-offer-migration.sql).
// Until that SQL has been run every function here fails with a "missing table" error, which callers turn into
// a harmless "offer off" (public) or a setup message (admin) via isMissingOfferTable().
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { getBrandByDomain, getBrandKey, getSiteUrl } from '@/config/brands';

export const NOT_SETUP = 'The subscriber tables are not set up yet. Run supabase-subscriber-offer-migration.sql in the Supabase SQL Editor first.';

export const LIMITS = { headline: 80, description: 300, button: 30, delayMax: 300, email: 254, search: 100 };

export const DEFAULT_SETTINGS = {
  enabled: false,
  rewardType: 'coupon',
  rewardProductId: null,
  rewardCouponId: null,
  headline: 'Get a free gift',
  description: 'Join our list and we will email you a free gift. You can unsubscribe at any time.',
  buttonText: 'Send me my gift',
  delaySeconds: 10,
};

export function isMissingOfferTable(err) {
  const m = `${err?.message || ''} ${err?.meta?.message || ''}`;
  return /offer_(settings|subscribers)/i.test(m) && /does not exist|relation/i.test(m);
}

export const brandFromHost = (host) => getBrandByDomain(String(host || '').split(':')[0]);
export const brandKeyOf = (brand) => getBrandKey(brand);

// ---------- small helpers ----------

export function normalizeEmail(raw) {
  const e = String(raw ?? '').trim().toLowerCase();
  if (e.length < 5 || e.length > LIMITS.email) return null;
  // one "@", no spaces/control characters/quotes/commas; a dot in the domain
  if (!/^[^\s@,;:<>()[\]"'\\]+@[^\s@,;:<>()[\]"'\\]+\.[^\s@,;:<>()[\]"'\\]{2,}$/.test(e)) return null;
  return e;
}

export const newToken = () => crypto.randomBytes(32).toString('base64url');
export const looksLikeToken = (t) => typeof t === 'string' && /^[A-Za-z0-9_-]{32,64}$/.test(t);

// Per-server-instance limiter (same approach as the order lookup endpoint)
const buckets = new Map();
export function rateLimited(key, max, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) buckets.clear();
  return hits.length > max;
}

export const clientIp = (request) => request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

// Browsers send Origin on cross-site form posts; refuse those. Same-site and non-browser calls pass.
export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === request.headers.get('host'); } catch { return false; }
}

// A cell that starts with = + - @ (or a tab/CR) would run as a formula when the CSV is opened in a spreadsheet
export function csvCell(value) {
  let s = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// ---------- admin list helpers (shared by the list and the CSV export; the private token is never selected) ----------

const STATUSES = ['pending', 'confirmed', 'unsubscribed'];
export const PUBLIC_COLUMNS = 'id::text AS id, email, status, reward_type, created_at, confirmed_at, unsubscribed_at, email_count, download_count';

export function listFilter(searchParams, brandKey) {
  const params = [brandKey];
  let where = 'brand_key = $1';
  const status = searchParams.get('status');
  if (STATUSES.includes(status)) { params.push(status); where += ` AND status = $${params.length}`; }
  const q = String(searchParams.get('q') || '').trim().slice(0, LIMITS.search);
  if (q) { params.push(`%${q.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`); where += ` AND email LIKE $${params.length} ESCAPE '\\'`; }
  return { where, params };
}

// ---------- settings ----------

function rowToSettings(r) {
  return {
    enabled: r.enabled === true,
    rewardType: r.reward_type,
    rewardProductId: r.reward_product_id || null,
    rewardCouponId: r.reward_coupon_id || null,
    headline: r.headline,
    description: r.description,
    buttonText: r.button_text,
    delaySeconds: r.delay_seconds,
  };
}

export async function getSettings(brandKey) {
  const rows = await prisma.$queryRawUnsafe('SELECT * FROM offer_settings WHERE brand_key = $1', brandKey);
  return rows[0] ? rowToSettings(rows[0]) : { ...DEFAULT_SETTINGS };
}

// Validates admin input; throws Error(message) for bad values
export function parseSettingsInput(b) {
  const text = (v, name, max, { required = false } = {}) => {
    const s = String(v ?? '').trim();
    if (required && !s) throw new Error(`${name} is required`);
    if (s.length > max) throw new Error(`${name} must be ${max} characters or fewer`);
    return s;
  };
  const rewardType = b.rewardType === 'product' ? 'product' : b.rewardType === 'coupon' ? 'coupon' : null;
  if (!rewardType) throw new Error('Choose a reward type');
  const delay = Number(b.delaySeconds);
  if (!Number.isInteger(delay) || delay < 0 || delay > LIMITS.delayMax) throw new Error(`Delay must be a whole number from 0 to ${LIMITS.delayMax} seconds`);
  const id = (v) => (v ? String(v).slice(0, 64) : null);
  return {
    enabled: b.enabled === true,
    rewardType,
    rewardProductId: rewardType === 'product' ? id(b.rewardProductId) : null,
    rewardCouponId: rewardType === 'coupon' ? id(b.rewardCouponId) : null,
    headline: text(b.headline, 'Headline', LIMITS.headline, { required: true }),
    description: text(b.description, 'Description', LIMITS.description),
    buttonText: text(b.buttonText, 'Button text', LIMITS.button, { required: true }),
    delaySeconds: delay,
  };
}

export async function saveSettings(brandKey, s) {
  await prisma.$executeRawUnsafe(
    `INSERT INTO offer_settings (brand_key, enabled, reward_type, reward_product_id, reward_coupon_id, headline, description, button_text, delay_seconds, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::int, now())
     ON CONFLICT (brand_key) DO UPDATE SET enabled = EXCLUDED.enabled, reward_type = EXCLUDED.reward_type,
       reward_product_id = EXCLUDED.reward_product_id, reward_coupon_id = EXCLUDED.reward_coupon_id,
       headline = EXCLUDED.headline, description = EXCLUDED.description, button_text = EXCLUDED.button_text,
       delay_seconds = EXCLUDED.delay_seconds, updated_at = now()`,
    brandKey, s.enabled, s.rewardType, s.rewardProductId, s.rewardCouponId, s.headline, s.description, s.buttonText, s.delaySeconds
  );
}

// ---------- reward ----------

export async function getProduct(id) {
  if (!id) return null;
  const rows = await prisma.$queryRawUnsafe('SELECT id::text AS id, title, pdf_path, is_active FROM products WHERE id::text = $1 LIMIT 1', String(id));
  return rows[0] || null;
}

export async function getCoupon(id) {
  if (!id) return null;
  const rows = await prisma.$queryRawUnsafe(
    'SELECT id::text AS id, code, description, discount_type, discount_value::float8 AS discount_value, starts_at, expires_at, usage_limit, used_count, is_active FROM coupons WHERE id::text = $1 LIMIT 1',
    String(id)
  );
  return rows[0] || null;
}

// Why a coupon cannot be handed out right now (null = fine)
export function couponProblem(c) {
  if (!c) return 'That coupon no longer exists';
  if (!c.is_active) return 'That coupon is switched off';
  const now = new Date();
  if (c.starts_at && new Date(c.starts_at) > now) return 'That coupon has not started yet';
  if (c.expires_at && new Date(c.expires_at) < now) return 'That coupon has expired';
  if (c.usage_limit != null && c.used_count >= c.usage_limit) return 'That coupon has reached its usage limit';
  return null;
}

export function productProblem(p) {
  if (!p) return 'That product no longer exists';
  if (!p.is_active) return 'That product is switched off';
  if (!p.pdf_path) return 'That product has no downloadable file';
  return null;
}

// Can the configured reward be delivered right now? { ok, problem, product?, coupon? }
export async function checkReward(settings) {
  try {
    if (settings.rewardType === 'product') {
      if (!settings.rewardProductId) return { ok: false, problem: 'Choose the free product to give away' };
      const product = await getProduct(settings.rewardProductId);
      const problem = productProblem(product);
      return problem ? { ok: false, problem } : { ok: true, product };
    }
    if (!settings.rewardCouponId) return { ok: false, problem: 'Choose the coupon to give away' };
    const coupon = await getCoupon(settings.rewardCouponId);
    const problem = couponProblem(coupon);
    return problem ? { ok: false, problem } : { ok: true, coupon };
  } catch (err) {
    if (/coupons|products/i.test(String(err?.message)) && /does not exist/i.test(String(err?.message))) {
      return { ok: false, problem: 'The products or coupons tables are not available' };
    }
    throw err;
  }
}

// What a confirmed subscriber receives, based on the reward saved on their row
export async function resolveReward(sub) {
  if (sub.reward_type === 'coupon') {
    const coupon = await getCoupon(sub.reward_coupon_id);
    const problem = couponProblem(coupon);
    return problem
      ? { type: 'coupon', available: false, message: 'Sorry, this gift is no longer available. We will be in touch.' }
      : { type: 'coupon', available: true, code: coupon.code, discount: coupon.discount_type === 'PERCENT' ? `${coupon.discount_value}% off` : `$${Number(coupon.discount_value).toFixed(2)} off` };
  }
  const product = await getProduct(sub.reward_product_id);
  const problem = productProblem(product);
  return problem
    ? { type: 'product', available: false, message: 'Sorry, this gift is no longer available. We will be in touch.' }
    : { type: 'product', available: true, title: product.title };
}

// ---------- links ----------

export const confirmUrl = (brand, token) => `${getSiteUrl(brand)}/offer/confirm?t=${encodeURIComponent(token)}`;
export const unsubscribeUrl = (brand, token) => `${getSiteUrl(brand)}/offer/unsubscribe?t=${encodeURIComponent(token)}`;
