'use client';

import { useRef, useState } from 'react';
import { Bold, Heading2, List, ListOrdered, Eye, Pencil, Wand2, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import FormattedDescription from '@/components/FormattedDescription';

const TEMPLATE = `Write one or two sentences that tell customers what they are getting.

## What's included
- First thing in the pack
- Second thing in the pack
- Third thing in the pack

## Great for
- Birthday parties
- Classroom activities

## How it works
1. Complete checkout
2. Download your files instantly
3. Print as many times as you like`;

// Friendly description editor: toolbar buttons work on the selected text, lists continue when you press Enter,
// and a Write / Preview switch shows exactly what customers will see. The saved text format is documented in
// lib/descriptionFormat.js.
export default function DescriptionEditor({ value, onChange, id = 'description' }) {
  const ref = useRef(null);
  const [mode, setMode] = useState('write'); // write | preview
  const [showTips, setShowTips] = useState(false);
  const text = value || '';

  // Replace a range with new text and put the cursor/selection where we want it. execCommand keeps Ctrl+Z working.
  const edit = (start, end, replacement, selStart, selEnd) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(start, end);
    let done = false;
    try { done = document.execCommand('insertText', false, replacement); } catch { done = false; }
    if (!done) {
      const live = el.value;
      onChange(live.slice(0, start) + replacement + live.slice(end));
    }
    const a = selStart ?? start + replacement.length;
    const b = selEnd ?? selStart ?? start + replacement.length;
    el.setSelectionRange(a, b);
    // React re-renders the box right after; set the selection again once that has happened
    requestAnimationFrame(() => el.setSelectionRange(a, b));
    setTimeout(() => el.setSelectionRange(a, b), 0);
  };

  // Start/end of the whole lines touched by the selection
  const lineRange = () => {
    const el = ref.current;
    const live = el.value; // the box itself, never the (possibly one keystroke behind) React copy
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const start = live.lastIndexOf('\n', s - 1) + 1;
    let end = live.indexOf('\n', e);
    if (end === -1) end = live.length;
    return { start, end, live };
  };

  const toggleLinePrefix = (kind) => {
    const { start, end, live } = lineRange();
    const lines = live.slice(start, end).split('\n');
    const bulletRe = /^\s*[-*•]\s+/;
    const numRe = /^\s*\d+[.)]\s+/;
    const headRe = /^#{1,6}\s+/;
    const re = kind === 'ul' ? bulletRe : kind === 'ol' ? numRe : headRe;
    const nonEmpty = lines.filter((l) => l.trim());
    const allHave = nonEmpty.length > 0 && nonEmpty.every((l) => re.test(l));
    let n = 0;
    const out = lines.map((l) => {
      if (!l.trim()) return l;
      const bare = l.replace(bulletRe, '').replace(numRe, '').replace(headRe, '');
      if (allHave) return bare;
      n += 1;
      return kind === 'ul' ? `- ${bare}` : kind === 'ol' ? `${n}. ${bare}` : `## ${bare}`;
    });
    const replacement = out.join('\n');
    edit(start, end, replacement, start, start + replacement.length);
  };

  const toggleBold = () => {
    const el = ref.current;
    const s = el.selectionStart;
    const e = el.selectionEnd;
    const sel = el.value.slice(s, e);
    if (sel.startsWith('**') && sel.endsWith('**') && sel.length >= 4) {
      edit(s, e, sel.slice(2, -2), s, e - 4);
    } else if (sel) {
      edit(s, e, `**${sel}**`, s, e + 4);
    } else {
      edit(s, e, '****', s + 2, s + 2); // cursor between the stars, ready to type
    }
  };

  // Enter on a list line continues the list; Enter on an empty list line ends it
  const onKeyDown = (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'b') {
      ev.preventDefault();
      toggleBold();
      return;
    }
    if (ev.key !== 'Enter' || ev.shiftKey || ev.altKey) return;
    const el = ref.current;
    if (el.selectionStart !== el.selectionEnd) return;
    const live = el.value;
    const pos = el.selectionStart;
    const lineStart = live.lastIndexOf('\n', pos - 1) + 1;
    const lineEnd = live.indexOf('\n', pos) === -1 ? live.length : live.indexOf('\n', pos);
    const line = live.slice(lineStart, lineEnd);
    const m = line.match(/^(\s*)([-*•]|\d+[.)])\s+(.*)$/);
    if (!m || pos < lineStart + (line.length - m[3].length)) return;
    ev.preventDefault();
    if (!m[3].trim()) {
      edit(lineStart, lineEnd, '\n', lineStart + 1, lineStart + 1); // empty item: finish the list with a blank line
      return;
    }
    const marker = /\d/.test(m[2]) ? `${parseInt(m[2], 10) + 1}.` : m[2];
    edit(pos, pos, `\n${m[1]}${marker} `);
  };

  const hasText = text.trim().length > 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <div className="inline-flex rounded-md border overflow-hidden">
          <button type="button" onClick={() => setMode('write')} className={`px-3 py-1.5 text-sm flex items-center gap-1.5 ${mode === 'write' ? 'bg-primary text-primary-foreground' : 'bg-white hover:bg-gray-50'}`}>
            <Pencil className="h-3.5 w-3.5" /> Write
          </button>
          <button type="button" onClick={() => setMode('preview')} className={`px-3 py-1.5 text-sm flex items-center gap-1.5 border-l ${mode === 'preview' ? 'bg-primary text-primary-foreground' : 'bg-white hover:bg-gray-50'}`}>
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
        </div>

        {mode === 'write' && (
          <>
            <span className="mx-1 h-5 w-px bg-gray-200" />
            <Button type="button" variant="outline" size="sm" title="Bold: select text, then click (Ctrl+B)" onClick={toggleBold}>
              <Bold className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" title="Make the selected line a section heading" onClick={() => toggleLinePrefix('h')}>
              <Heading2 className="h-4 w-4 mr-1" /> Heading
            </Button>
            <Button type="button" variant="outline" size="sm" title="Turn the selected lines into bullet points" onClick={() => toggleLinePrefix('ul')}>
              <List className="h-4 w-4 mr-1" /> Bullets
            </Button>
            <Button type="button" variant="outline" size="sm" title="Turn the selected lines into a numbered list" onClick={() => toggleLinePrefix('ol')}>
              <ListOrdered className="h-4 w-4 mr-1" /> Numbers
            </Button>
          </>
        )}

        <div className="ml-auto flex gap-2">
          {!hasText && mode === 'write' && (
            <Button type="button" variant="outline" size="sm" onClick={() => onChange(TEMPLATE)}>
              <Wand2 className="h-4 w-4 mr-1" /> Start from a template
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowTips((v) => !v)}>
            <Lightbulb className="h-4 w-4 mr-1" /> Tips
          </Button>
        </div>
      </div>

      {showTips && (
        <div className="mb-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 space-y-1">
          <p><strong>Bold:</strong> select some words and click <strong>B</strong> (or press Ctrl+B).</p>
          <p><strong>Heading:</strong> click inside a line and press <strong>Heading</strong>, for example "What's included".</p>
          <p><strong>Bullets / numbers:</strong> select several lines and press the button. Press Enter to add the next item, and Enter on an empty item to finish the list.</p>
          <p><strong>Paragraphs:</strong> leave an empty line between them. A long single paragraph is split into short paragraphs automatically.</p>
        </div>
      )}

      {mode === 'write' ? (
        <Textarea
          id={id}
          ref={ref}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Tell customers what this product is, what's included and how to use it. Click “Start from a template” for an example."
          rows={12}
        />
      ) : (
        <div className="min-h-[200px] rounded-lg border bg-gray-50 p-4">
          {hasText ? <FormattedDescription text={text} /> : <p className="text-sm text-muted-foreground">Nothing to preview yet. Switch to “Write” and add a description.</p>}
        </div>
      )}
    </div>
  );
}
