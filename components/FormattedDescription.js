import { parseDescription } from '@/lib/descriptionFormat';

// **bold** inside a line
function Inline({ text }) {
  const parts = String(text).split(/\*\*([^*]+)\*\*/);
  return parts.map((p, i) => (i % 2 === 1 ? <strong key={i} className="font-bold text-gray-900">{p}</strong> : p));
}

// Product description with headings, bullets and short paragraphs (see lib/descriptionFormat.js for what the admin can type)
export default function FormattedDescription({ text, className = '' }) {
  const blocks = parseDescription(text);
  if (blocks.length === 0) return null;

  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((b, i) => {
        if (b.type === 'h') {
          return <h2 key={i} className="text-xl font-black text-gray-800 pt-2">{b.text}</h2>;
        }
        if (b.type === 'ul') {
          return (
            <ul key={i} className="list-disc pl-6 space-y-1.5 marker:text-purple-500 text-gray-700 text-lg leading-relaxed">
              {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
            </ul>
          );
        }
        if (b.type === 'ol') {
          return (
            <ol key={i} className="list-decimal pl-6 space-y-1.5 marker:font-bold marker:text-purple-500 text-gray-700 text-lg leading-relaxed">
              {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
            </ol>
          );
        }
        return <p key={i} className="text-gray-700 text-lg leading-relaxed"><Inline text={b.text} /></p>;
      })}
    </div>
  );
}
