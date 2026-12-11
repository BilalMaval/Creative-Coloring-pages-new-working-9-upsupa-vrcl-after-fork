import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { NOT_SETUP, isMissingOfferTable, brandFromHost, brandKeyOf, listFilter, PUBLIC_COLUMNS } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 50;

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const brandKey = brandKeyOf(brandFromHost(request.headers.get('host')));
    const sp = new URL(request.url).searchParams;
    const page = Math.max(parseInt(sp.get('page'), 10) || 1, 1);
    const { where, params } = listFilter(sp, brandKey);

    const [rows, total, stats] = await Promise.all([
      prisma.$queryRawUnsafe(
        `SELECT ${PUBLIC_COLUMNS} FROM offer_subscribers WHERE ${where} ORDER BY created_at DESC LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`, ...params
      ),
      prisma.$queryRawUnsafe(`SELECT count(*)::int AS n FROM offer_subscribers WHERE ${where}`, ...params),
      prisma.$queryRawUnsafe(
        `SELECT count(*)::int AS total,
                count(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
                count(*) FILTER (WHERE status = 'pending')::int AS waiting,
                count(*) FILTER (WHERE status = 'unsubscribed')::int AS unsubscribed
         FROM offer_subscribers WHERE brand_key = $1`, brandKey
      ),
    ]);
    return NextResponse.json({
      success: true,
      data: rows,
      stats: stats[0],
      page,
      pageSize: PAGE_SIZE,
      totalMatching: total[0]?.n || 0,
    });
  } catch (err) {
    if (isMissingOfferTable(err)) return NextResponse.json({ success: false, setupRequired: true, error: NOT_SETUP }, { status: 503 });
    console.error('List subscribers error:', err);
    return NextResponse.json({ success: false, error: 'Failed to load subscribers' }, { status: 500 });
  }
}
