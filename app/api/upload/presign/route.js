import { NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getR2Client, R2_BUCKET, R2_PUBLIC_URL } from '@/lib/r2Client';
import { validateDownloadFile } from '@/lib/upload';
import { validateVideoFile } from '@/lib/media';
import { requireAdmin } from '@/lib/adminAuth';

export const runtime = 'nodejs';

// Admin only. Returns a short-lived signed URL so the browser can upload a file straight to R2, bypassing
// Vercel's 4.5MB request limit. The browser must PUT with the returned Content-Type.
//  - default: a downloadable file (up to 300MB)
//  - kind "video": a product gallery video (MP4/WebM, up to 100MB). A second signed URL is returned for its cover
//    picture (JPEG), which is stored beside it so the product page can show it before the video plays.
export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { fileName, size, kind } = await request.json();
    const rand = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const client = getR2Client();

    if (kind === 'video') {
      const { ext, mimeType } = validateVideoFile(String(fileName || ''), Number(size));
      const key = `videos/${rand}.${ext}`;
      const posterKey = `video-posters/${rand}.jpg`;
      const [uploadUrl, posterUploadUrl] = await Promise.all([
        getSignedUrl(client, new PutObjectCommand({ Bucket: R2_BUCKET(), Key: key, ContentType: mimeType }), { expiresIn: 1800 }),
        getSignedUrl(client, new PutObjectCommand({ Bucket: R2_BUCKET(), Key: posterKey, ContentType: 'image/jpeg' }), { expiresIn: 1800 }),
      ]);
      return NextResponse.json({
        success: true, uploadUrl, contentType: mimeType, key, url: `${R2_PUBLIC_URL()}/${key}`,
        posterUploadUrl, posterContentType: 'image/jpeg',
      });
    }

    const { ext, mimeType } = validateDownloadFile(String(fileName || ''), Number(size));
    const key = `pdfs/${rand}.${ext}`;
    const uploadUrl = await getSignedUrl(
      client,
      new PutObjectCommand({ Bucket: R2_BUCKET(), Key: key, ContentType: mimeType }),
      { expiresIn: 900 }
    );

    return NextResponse.json({ success: true, uploadUrl, contentType: mimeType, key, url: `${R2_PUBLIC_URL()}/${key}` });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Could not prepare upload' }, { status: 400 });
  }
}
