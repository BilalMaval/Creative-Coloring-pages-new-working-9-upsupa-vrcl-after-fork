import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { NOT_SETUP, isMissingOfferTable, brandFromHost, brandKeyOf } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Delete one subscriber (only on the website this admin page is opened on)
export async function DELETE(request, { params }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { id } = params;
  if (!UUID.test(id)) return NextResponse.json({ success: false, error: 'Invalid subscriber' }, { status: 400 });
  try {
    const brandKey = brandKeyOf(brandFromHost(request.headers.get('host')));
    const n = await prisma.$executeRawUnsafe('DELETE FROM offer_subscribers WHERE id = $1::uuid AND brand_key = $2', id, brandKey);
    if (n === 0) return NextResponse.json({ success: false, error: 'Subscriber not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (isMissingOfferTable(err)) return NextResponse.json({ success: false, setupRequired: true, error: NOT_SETUP }, { status: 503 });
    console.error('Delete subscriber error:', err);
    return NextResponse.json({ success: false, error: 'Failed to delete the subscriber' }, { status: 500 });
  }
}
