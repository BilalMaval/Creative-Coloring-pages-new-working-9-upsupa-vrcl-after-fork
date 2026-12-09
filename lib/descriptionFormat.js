// Turns an admin-written product description into readable blocks.
//
// What the admin can type (all optional; plain text still works exactly as before):
//   ## Heading            -> a section heading  (a line that is only **bold** works too)
//   - item  /  * item  /  • item   -> bullet list
//   1. item               -> numbered list
//   **word**              -> bold text inside a line
//   blank line            -> new paragraph (every non-empty line is its own paragraph)
//
// Older descriptions are one long paragraph. When that is the ONLY thing in the text, it is split into short
// paragraphs of 2-3 sentences so it reads well without anyone having to edit it.

const LONG_SINGLE_PARAGRAPH = 350;
const CHUNK_TARGET = 260;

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

export function parseDescription(text) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let list = null;

  const closeList = () => { list = null; };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { closeList(); continue; }

    let m;
    if ((m = line.match(/^#{1,6}\s+(.+)$/))) {
      closeList();
      blocks.push({ type: 'h', text: m[1].trim() });
    } else if ((m = line.match(/^\*\*([^*]+)\*\*:?$/))) {
      closeList();
      blocks.push({ type: 'h', text: m[1].trim() });
    } else if ((m = line.match(/^[-*•]\s+(.+)$/))) {
      if (!list || list.type !== 'ul') { list = { type: 'ul', items: [] }; blocks.push(list); }
      list.items.push(m[1].trim());
    } else if ((m = line.match(/^\d+[.)]\s+(.+)$/))) {
      if (!list || list.type !== 'ol') { list = { type: 'ol', items: [] }; blocks.push(list); }
      list.items.push(m[1].trim());
    } else {
      closeList();
      blocks.push({ type: 'p', text: line });
    }
  }

  // Legacy descriptions: a single long paragraph and nothing else
  if (blocks.length === 1 && blocks[0].type === 'p' && blocks[0].text.length > LONG_SINGLE_PARAGRAPH) {
    return chunkParagraph(blocks[0].text).map((t) => ({ type: 'p', text: t }));
  }
  return blocks;
}

// Plain text without any formatting marks, for meta descriptions and structured data
export function descriptionToPlainText(text) {
  return parseDescription(text)
    .map((b) => (b.items ? b.items.join('. ') : b.text))
    .join(' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
