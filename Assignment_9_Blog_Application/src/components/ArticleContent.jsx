import React from 'react';

/**
 * Safely formats structured blog prose (## headings, - bullets, > quotes, paragraphs)
 * into clean React elements without using dangerouslySetInnerHTML.
 */
export const ArticleContent = ({ content = '' }) => {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="article-prose">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        const lines = trimmed.split('\n');

        // Heading (## or ###)
        if (lines.length === 1 && /^#{1,3}\s+/.test(trimmed)) {
          const text = trimmed.replace(/^#{1,3}\s+/, '');
          return (
            <h2 key={idx} className="prose-heading">
              {text}
            </h2>
          );
        }

        // Heading followed by body paragraph inside same block
        if (lines.length > 1 && /^#{1,3}\s+/.test(lines[0])) {
          const headingText = lines[0].replace(/^#{1,3}\s+/, '');
          const rest = lines.slice(1).join(' ').trim();
          return (
            <div key={idx} className="prose-section">
              <h2 className="prose-heading">{headingText}</h2>
              {rest && <p className="prose-paragraph">{rest}</p>}
            </div>
          );
        }

        // Blockquote (> ...)
        if (lines.every((l) => l.trim().startsWith('>'))) {
          const quoteText = lines.map((l) => l.trim().replace(/^>\s?/, '')).join(' ');
          return (
            <blockquote key={idx} className="prose-quote">
              {quoteText}
            </blockquote>
          );
        }

        // Bullet list (- or *)
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="prose-list">
              {lines.map((l, i) => (
                <li key={i}>{l.trim().replace(/^[-*]\s+/, '')}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={idx} className="prose-paragraph">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
};
