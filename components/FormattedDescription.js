'use client';

import { useId, useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { parseDescription, splitLabel } from '@/lib/descriptionFormat';

const COLLAPSE_OVER = 900; // characters: longer descriptions start folded

// **bold** inside a line. Everything is rendered as text, never as HTML.
function Inline({ text }) {
  const parts = String(text).split(/\*\*([^*]+)\*\*/);
  return parts.map((p, i) => (i % 2 === 1 ? <strong key={i} className="font-bold text-gray-900">{p}</strong> : p));
}

function Item({ text, ordered }) {
  const parts = splitLabel(text);
  return (
    <li className="flex gap-3">
      {!ordered && <Check className="h-5 w-5 mt-1 text-purple-600 shrink-0" aria-hidden="true" />}
      <span className="min-w-0 break-words">
        {parts ? <><strong className="font-bold text-gray-900">{parts.label}</strong>{parts.sep}{parts.rest}</> : <Inline text={text} />}
      </span>
    </li>
  );
}

// Product description with headings, check-mark bullets and short paragraphs (see lib/descriptionFormat.js for
// what the admin can type). Long descriptions start folded with a "Read full description" toggle.
export default function FormattedDescription({ text, className = '', foldable = true }) {
  const blocks = useMemo(() => parseDescription(text), [text]);
  const long = foldable && String(text || '').length > COLLAPSE_OVER;
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  if (blocks.length === 0) return null;
  const folded = long && !open;

  return (
    <div className={className}>
      <div id={bodyId} className={`relative space-y-4 ${folded ? 'max-h-80 overflow-hidden' : ''}`}>
        {blocks.map((b, i) => {
          if (b.type === 'h') {
            return <h2 key={i} className={`text-xl font-black text-gray-800 ${i ? 'pt-2' : ''}`}>{b.text}</h2>;
          }
          if (b.type === 'ul') {
            return <ul key={i} className="space-y-2 text-gray-700 text-lg leading-relaxed">{b.items.map((it, j) => <Item key={j} text={it} />)}</ul>;
          }
          if (b.type === 'ol') {
            return (
              <ol key={i} className="list-decimal pl-6 space-y-1.5 marker:font-bold marker:text-purple-500 text-gray-700 text-lg leading-relaxed">
                {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
              </ol>
            );
          }
          return <p key={i} className="text-gray-700 text-lg leading-relaxed break-words"><Inline text={b.text} /></p>;
        })}
        {folded && <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" aria-hidden="true" />}
      </div>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="mt-3 inline-flex items-center gap-1 min-h-[44px] text-sm font-bold text-purple-700 hover:underline"
        >
          {open ? 'Show less' : 'Read full description'}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
