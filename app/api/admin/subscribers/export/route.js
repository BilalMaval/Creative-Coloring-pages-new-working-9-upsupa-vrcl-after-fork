import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { NOT_SETUP, isMissingOfferTable, brandFromHost, brandKeyOf, listFilter, PUBLIC_COLUMNS, csvCell } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_ROWS = 50000;
const iso = (d) => (d ? new Date(d).toISOString() : '');

// CSV of the subscribers matching the current search/filter. No tokens. Cells that could run as spreadsheet
// formulas are neutralised (see csvCell).
export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const brandKey = brandKeyOf(brandFromHost(request.headers.get('host')));
    const { where, params } = listFilter(new URL(request.url).searchParams, brandKey);
    const rows = await prisma.$queryRawUnsafe(
      `SELECT ${PUBLIC_COLUMNS} FROM offer_subscribers WHERE ${where} ORDER BY created_at DESC LIMIT ${MAX_ROWS}`, ...params
    );
    const header = ['email', 'status', 'reward', 'signed_up', 'confirmed', 'unsubscribed', 'emails_sent', 'downloads'];
    const lines = [header.map(csvCell).join(',')];
    for (const r of rows) {
      lines.push([r.email, r.status, r.reward_type, iso(r.created_at), iso(r.confirmed_at), iso(r.unsubscribed_at), r.email_count, r.download_count].map(csvCell).join(','));
    }
    return new NextResponse('﻿' + lines.join('\r\n') + '\r\n', {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    if (isMissingOfferTable(err)) return NextResponse.json({ success: false, setupRequired: true, error: NOT_SETUP }, { status: 503 });
    console.error('Export subscribers error:', err);
    return NextResponse.json({ success: false, error: 'Failed to export' }, { status: 500 });
  }
}
