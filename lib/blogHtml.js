// Blog posts are stored as complete HTML documents (their own doctype, <head> with title / canonical / share-image tags, and <body>).
// Dropped as they are into the page, those tags end up inside the article: a second <title>, a second canonical (on three posts it
// pointed at an address that does not exist) and a second share image (often a "REPLACE-WITH-UPLOADED..." placeholder).
// This keeps what the article needs, its <style> blocks and its body content, and removes the rest.
export function cleanPostHtml(html) {
  let s = String(html || '');
  // <head>: keep only its <style> blocks
  s = s.replace(/<head(\s[^>]*)?>([\s\S]*?)<\/head>/gi, (_, _attrs, headHtml) => (headHtml.match(/<style[\s\S]*?<\/style>/gi) || []).join('\n'));
  s = s
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<\/?(html|head|body)(\s[^>]*)?>/gi, '')
    // anything that belongs in a document head must not appear in the article
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*>/gi, '')
    .replace(/<link\b[^>]*>/gi, '');
  return s.trim();
}
