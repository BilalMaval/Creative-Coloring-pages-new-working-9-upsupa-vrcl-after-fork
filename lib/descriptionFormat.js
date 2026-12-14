// Turns an admin-written product description into readable blocks.
//
// What the admin can type (all optional; plain text still works):
//   ## Heading            -> a section heading  (a line that is only **bold** works too)
//   - item  /  * item  /  • item   -> bullet list
//   1. item               -> numbered list
//   **word**              -> bold text inside a line
//   blank line            -> new paragraph
//
// Descriptions written WITHOUT any marks (the older ones) are laid out sensibly too:
//   - a short line (<= 90 chars) standing alone, or ending in ":", is a heading
//   - 2+ consecutive short lines (<= 160 chars) become a bullet list
//   - a one-item list becomes a paragraph
//   - a single long paragraph with nothing else is split into short paragraphs of 2-3 sentences
// In bullets, "Label: text" or "Label – text" shows the label in bold (see splitLabel).
// Explicit marks always win over these guesses. Nothing here ever produces HTML: callers render text only.

export const MAX_HEADING = 90;   // longest unmarked line that can be a heading
export const MAX_ITEM = 160;     // longest unmarked line that can be a bullet
const LONG_SINGLE_PARAGRAPH = 350;
const CHUNK_TARGET = 260;

const BULLET = /^[-*•]\s+(.+)$/;
const NUMBERED = /^\d+[.)]\s+(.+)$/;
const MARKED_HEADING = /^#{1,6}\s+(.+)$/;
const BOLD_ONLY = /^\*\*([^*]+)\*\*:?$/;

const norm = (s) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/ /g, ' ');

function splitSentences(text) {
  return text.split(/(?<=[.!?])\s+(?=[A-Z0-9"'“(])/);
}

function chunkParagraph(text) {
  const sentences = splitSentences(text);
  if (sentences.length < 3) return [text];
  const chunks = [];
  let current = '';
  for (const s of sentences) {
    current = current ? `${current} ${s}` : s;
    if (current.length >= CHUNK_TARGET) {
      chunks.push(current);
      current = '';
    }
  }
  if (current) {
    // keep a tiny tail attached to the previous paragraph instead of leaving a lonely short one
    if (chunks.length && current.length < 80) chunks[chunks.length - 1] += ` ${current}`;
    else chunks.push(current);
  }
  return chunks;
}

// "Label: rest" or "Label – rest" at the start of a bullet. The label (<= 45 chars, not ending in punctuation) is bold.
export function splitLabel(text) {
  const m = /^(.{2,45}?)(:\s+|\s[–—-]\s)(.+)$/.exec(text);
  if (!m || /[.!?,;]$/.test(m[1]) || /\*\*/.test(text)) return null;
  return { label: m[1], sep: m[2].startsWith(':') ? ': ' : m[2], rest: m[3] };
}

// Lines that were hard-wrapped in the middle of a sentence (a line that ends without punctuation, or with a comma,
// and the next one starts in lowercase) are one paragraph, not a list.
function isWrappedText(lines) {
  return lines.some((l, i) => i < lines.length - 1 && (/,$/.test(l) || (!/[.!?:;"”'’)\]]$/.test(l) && /^[a-z]/.test(lines[i + 1]))));
}

export function parseDescription(text) {
  const lines = norm(text).split('\n');
  // Groups of consecutive non-blank lines (a blank line separates paragraphs)
  const groups = [];
  let current = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { if (current.length) groups.push(current); current = []; } else current.push(line);
  }
  if (current.length) groups.push(current);

  let blocks = [];
  for (const group of groups) {
    const hasMarks = group.some((l) => MARKED_HEADING.test(l) || BULLET.test(l) || NUMBERED.test(l) || BOLD_ONLY.test(l));
    const allShort = group.length >= 2 && group.every((l) => l.length <= MAX_ITEM);
    let list = null;

    if (!hasMarks && group.length > 1 && isWrappedText(group)) {
      blocks.push({ type: 'p', text: group.join(' ') });
      continue;
    }

    group.forEach((line, i) => {
      let m;
      if ((m = line.match(MARKED_HEADING))) {
        list = null; blocks.push({ type: 'h', text: m[1].trim() }); return;
      }
      if ((m = line.match(BOLD_ONLY))) {
        list = null; blocks.push({ type: 'h', text: m[1].trim() }); return;
      }
      if ((m = line.match(BULLET))) {
        if (!list || list.type !== 'ul') { list = { type: 'ul', items: [] }; blocks.push(list); }
        list.items.push(m[1].trim()); return;
      }
      if ((m = line.match(NUMBERED))) {
        if (!list || list.type !== 'ol') { list = { type: 'ol', items: [] }; blocks.push(list); }
        list.items.push(m[1].trim()); return;
      }
      if (!hasMarks) {
        // Old text without any marks: apply the layout guesses
        if (group.length === 1 && line.length <= MAX_HEADING && (/:$/.test(line) || !/[.!?,;]$/.test(line))) {
          blocks.push({ type: 'h', text: line.replace(/:$/, '') }); return;
        }
        if (i === 0 && group.length > 1 && line.length <= MAX_HEADING && /:$/.test(line)) {
          blocks.push({ type: 'h', text: line.replace(/:$/, '') }); return; // "Heading:" straight above its lines
        }
        if (allShort) {
          if (!list || list.type !== 'ul') { list = { type: 'ul', items: [] }; blocks.push(list); }
          list.items.push(line); return;
        }
      }
      list = null;
      blocks.push({ type: 'p', text: line });
    });
  }

  // A lone item is not a list: show it as a paragraph
  blocks = blocks.map((b) => (b.items && b.items.length === 1 ? { type: 'p', text: b.items[0] } : b));

  // Legacy descriptions: a single long paragraph and nothing else
  if (blocks.length === 1 && blocks[0].type === 'p' && blocks[0].text.length > LONG_SINGLE_PARAGRAPH) {
    return chunkParagraph(blocks[0].text).map((t) => ({ type: 'p', text: t }));
  }
  return blocks;
}

// Plain text for meta descriptions, Open Graph, structured data and card snippets:
// no ##, -, ** marks and no line breaks. With `max`, cut at a word boundary and add "…".
export function plainDescription(text, max) {
  const out = parseDescription(text)
    .map((b) => (b.items ? b.items.join('. ') : b.text))
    .join(' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!max || out.length <= max) return out;
  const cut = out.slice(0, max);
  const at = cut.lastIndexOf(' ');
  return `${cut.slice(0, at > max * 0.6 ? at : max).replace(/[\s,;:–—-]+$/, '')}…`;
}

// Older name, still used in a few places
export const descriptionToPlainText = (text) => plainDescription(text);
