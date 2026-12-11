import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';
import { LIMITS } from '@/lib/offer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Product search for the reward picker (admin only). Shows whether each product has a downloadable file.
export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const q = String(new URL(request.url).searchParams.get('q') || '').trim().slice(0, LIMITS.search);
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    const rows = await prisma.$queryRawUnsafe(
      `SELECT id::text AS id, title, is_active, is_free, (pdf_path IS NOT NULL AND pdf_path <> '') AS has_file
       FROM products WHERE title ILIKE $1 ESCAPE '\\' ORDER BY has_file DESC, created_at DESC LIMIT 20`, like
    );
    return NextResponse.json({ success: true, data: rows.map((r) => ({ id: r.id, title: r.title, isActive: r.is_active, isFree: r.is_free, hasFile: r.has_file })) });
  } catch (err) {
    console.error('Offer product search error:', err);
    return NextResponse.json({ success: false, error: 'Search failed' }, { status: 500 });
  }
}
