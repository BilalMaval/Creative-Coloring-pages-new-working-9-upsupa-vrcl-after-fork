import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import {
  NOT_SETUP, isMissingOfferTable, brandFromHost, brandKeyOf, getSettings, parseSettingsInput, saveSettings,
  checkReward, getProduct, couponProblem,
} from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const setup = () => NextResponse.json({ success: false, setupRequired: true, error: NOT_SETUP }, { status: 503 });

// Settings of the website this admin page is opened on, plus what the reward picker needs
export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const brand = brandFromHost(request.headers.get('host'));
    const key = brandKeyOf(brand);
    const settings = await getSettings(key);
    const reward = await checkReward(settings);

    let coupons = [];
    try {
      const rows = await prisma.$queryRawUnsafe(
        'SELECT id::text AS id, code, description, discount_type, discount_value::float8 AS discount_value, starts_at, expires_at, usage_limit, used_count, is_active FROM coupons ORDER BY created_at DESC LIMIT 200'
      );
      coupons = rows.map((c) => ({
        id: c.id, code: c.code, description: c.description, discountType: c.discount_type, discountValue: c.discount_value,
        expiresAt: c.expires_at, usable: !couponProblem(c), problem: couponProblem(c),
      }));
    } catch { /* coupons not set up: the picker stays empty */ }

    const product = settings.rewardProductId ? await getProduct(settings.rewardProductId) : null;
    return NextResponse.json({
      success: true,
      brand: { key, name: brand.name },
      settings,
      rewardOk: reward.ok,
      rewardProblem: reward.ok ? null : reward.problem,
      coupons,
      product: product ? { id: product.id, title: product.title, hasFile: !!product.pdf_path, isActive: product.is_active } : null,
    });
  } catch (err) {
    if (isMissingOfferTable(err)) return setup();
    console.error('Load offer settings error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load the offer settings' }, { status: 500 });
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const brand = brandFromHost(request.headers.get('host'));
    const key = brandKeyOf(brand);
    const s = parseSettingsInput(await request.json());

    // Never switch on an offer that cannot deliver its reward
    if (s.enabled) {
      const reward = await checkReward(s);
      if (!reward.ok) return NextResponse.json({ success: false, error: `Cannot switch the offer on: ${reward.problem}.` }, { status: 400 });
    }
    await saveSettings(key, s);
    return NextResponse.json({ success: true, settings: s });
  } catch (err) {
    if (isMissingOfferTable(err)) return setup();
    if (!err?.code && !err?.meta && !err?.clientVersion) return NextResponse.json({ success: false, error: err.message }, { status: 400 });
    console.error('Save offer settings error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save the offer settings' }, { status: 500 });
  }
}
