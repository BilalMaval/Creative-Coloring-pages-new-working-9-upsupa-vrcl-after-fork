// Product gallery items are plain URLs. A video is stored in the same list as the images (no database change):
// its URL points to <cdn>/videos/<id>.mp4 (or .webm), and its cover picture lives next to it at
// <cdn>/video-posters/<id>.jpg (see /api/upload/presign, kind "video").

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100MB
export const VIDEO_MIME = { mp4: 'video/mp4', webm: 'video/webm' };

const VIDEO_URL = /^(https?:\/\/[^/]+)\/videos\/([^/?#]+)\.(?:mp4|webm)(?:[?#].*)?$/i;

export function isVideoUrl(url) {
  return typeof url === 'string' && VIDEO_URL.test(url);
}

// Cover picture shown before the video plays and in the thumbnail strip
export function videoPosterUrl(url) {
  const m = typeof url === 'string' ? url.match(VIDEO_URL) : null;
  return m ? `${m[1]}/video-posters/${m[2]}.jpg` : null;
}

export function validateVideoFile(fileName, size) {
  const ext = fileName?.split('.').pop()?.toLowerCase();
  if (!ext || !VIDEO_MIME[ext]) throw new Error('Invalid video type. Allowed: MP4 or WebM');
  if (!Number.isFinite(size) || size <= 0) throw new Error('File is empty');
  if (size > MAX_VIDEO_BYTES) throw new Error('Video too large. Max size: 100MB');
  return { ext, mimeType: VIDEO_MIME[ext] };
}
