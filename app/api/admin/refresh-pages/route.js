import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/adminAuth';
import { admin } from '@/lib/supabaseClients';
import { getBrandKeys } from '@/config/brands';

// Admin-only cache refresh for changes made OUTSIDE the admin screens (for example product text changed with a SQL
// script in the Supabase editor). Edits made in the admin screens already refresh the right pages by themselves.
//
//   GET /api/admin/refresh-pages                  -> every active product page, every bundle page, the bundles list and the home page
//   GET /api/admin/refresh-pages?slugs=a,b,c      -> only those products (plus the bundle pages and home page)
//
// Pages are only marked out of date; each one is rebuilt from the database the next time somebody visits it,
// so this does not cause a burst of work.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const wanted = (new URL(request.url).searchParams.get('slugs') || '')
      .split(',').map((s) => s.trim()).filter(Boolean);

    let slugs = wanted;
    if (!slugs.length) {
      const { data, error } = await admin.from('products').select('slug').eq('is_active', true).range(0, 4999);
      if (error) throw error;
      slugs = (data || []).map((p) => p.slug).filter(Boolean);
    }

    const brands = getBrandKeys();
    const targetsFor = (path) => [path || '/', ...brands.map((b) => `/${b}${path}`)];
    let refreshed = 0;
    for (const slug of slugs) {
      // The visitor-facing URL and the brand-internal URL it is rewritten to
      for (const target of [`/product/${slug}`, ...brands.map((b) => `/${b}/product/${slug}`)]) {
        try { revalidatePath(target); } catch (err) { console.error('revalidatePath failed:', target, err.message); }
      }
      refreshed++;
    }
    // Bundles (created or ended with SQL) and the pages that list them
    let bundleCount = 0;
    const { data: bundles } = await admin.from('bundles').select('slug');
    for (const b of bundles || []) {
      for (const target of targetsFor(`/bundle/${b.slug}`)) { try { revalidatePath(target); } catch {} }
      bundleCount++;
    }
    for (const path of ['', '/bundles']) {
      for (const target of targetsFor(path)) { try { revalidatePath(target); } catch {} }
    }
    return NextResponse.json({ success: true, refreshed, bundles: bundleCount });
  } catch (err) {
    console.error('refresh-pages error:', err);
    return NextResponse.json({ success: false, error: 'Refresh failed' }, { status: 500 });
  }
}
