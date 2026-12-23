import { Fragment, type ReactNode } from 'react';

interface SafeMarkdownProps {
  markdown: string;
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('mailto:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Parses inline markdown (links, inline code, bold, italic) into safe React nodes.
 * React escapes all text automatically, so literal angle brackets like `List<String>`
 * or `a < b` are preserved safely without executing HTML.
 */
function renderInline(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*)|_[^_\n]+_)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="px-1 py-0.5 bg-surface-container border border-outline-variant font-label text-label-sm text-acid-lime"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-on-surface">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (
      (token.startsWith('*') && token.endsWith('*')) ||
      (token.startsWith('_') && token.endsWith('_'))
    ) {
      tokens.push(
        <em key={key++} className="italic text-muted-text">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeUrl(href)) {
          const external = !href.trim().startsWith('mailto:');
          tokens.push(
            <a
              key={key++}
              href={href.trim()}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="text-acid-lime underline underline-offset-2 hover:text-on-acid-lime-muted"
            >
              {label}
            </a>,
          );
        } else {
          tokens.push(<Fragment key={key++}>{label}</Fragment>);
        }
      } else {
        tokens.push(token);
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

/**
 * Pure-React sanitized Markdown renderer for GitHub READMEs.
 * Supports headings (mapped safely to h3–h6 without skipping levels), fenced code
 * blocks with language badges, ordered/unordered lists, blockquotes, horizontal rules,
 * links (http/https/mailto only), inline code, bold, and italic.
 */
export function SafeMarkdown({ markdown }: SafeMarkdownProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip standalone HTML comments safely
    if (/^\s*<!--.*-->\s*$/.test(line)) {
      i++;
      continue;
    }

    // Fenced code block (preserves language tag)
    if (line.trimStart().startsWith('```')) {
      const lang = line.trimStart().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <div key={blockKey++} className="bg-surface-container border border-outline-variant overflow-hidden">
          {lang && (
            <div className="px-gutter-sm py-1 border-b border-outline-variant font-label text-[10px] text-secondary-text uppercase">
              {lang}
            </div>
          )}
          <pre className="p-gutter-md font-label text-label-sm text-acid-lime overflow-x-auto">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Horizontal rule
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push(<hr key={blockKey++} className="border-outline-variant my-gutter-xs" />);
      i++;
      continue;
    }

    // Headings (# -> h3, ## -> h4, ### -> h5, ####+ -> h6)
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2]);
      if (level === 1) {
        blocks.push(
          <h3 key={blockKey++} className="font-headline text-headline-md text-on-surface pt-gutter-xs">
            {content}
          </h3>,
        );
      } else if (level === 2) {
        blocks.push(
          <h4 key={blockKey++} className="font-label text-label-md text-acid-lime uppercase pt-gutter-xs">
            {content}
          </h4>,
        );
      } else if (level === 3) {
        blocks.push(
          <h5 key={blockKey++} className="font-label text-label-sm text-on-surface uppercase pt-gutter-xs">
            {content}
          </h5>,
        );
      } else {
        blocks.push(
          <h6 key={blockKey++} className="font-label text-label-sm text-secondary-text uppercase pt-gutter-xs">
            {content}
          </h6>,
        );
      }
      i++;
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={blockKey++}
          className="border-l-2 border-acid-lime pl-gutter-md py-gutter-xs font-body text-body-md text-muted-text italic"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*[-*+]\s+/, '');
        items.push(
          <li key={items.length} className="font-body text-body-md text-muted-text">
            {renderInline(text)}
          </li>,
        );
        i++;
      }
      blocks.push(
        <ul key={blockKey++} className="list-disc pl-gutter-lg flex flex-col gap-gutter-xs">
          {items}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*\d+\.\s+/, '');
        items.push(
          <li key={items.length} className="font-body text-body-md text-muted-text">
            {renderInline(text)}
          </li>,
        );
        i++;
      }
      blocks.push(
        <ol key={blockKey++} className="list-decimal pl-gutter-lg flex flex-col gap-gutter-xs">
          {items}
        </ol>,
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Markdown image line -> safe text label
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line.trim());
    if (imgMatch) {
      if (imgMatch[1]) {
        blocks.push(
          <span
            key={blockKey++}
            className="inline-block font-label text-label-sm text-secondary-text border border-outline-variant px-gutter-sm py-gutter-xs uppercase"
          >
            [MEDIA: {imgMatch[1]}]
          </span>,
        );
      }
      i++;
      continue;
    }

    // Multi-line paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith('```') &&
      !/^(#{1,6})\s+/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i]) &&
      !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p key={blockKey++} className="font-body text-body-md text-muted-text text-pretty">
          {renderInline(paraLines.join(' '))}
        </p>,
      );
    }
  }

  return <div className="flex flex-col gap-gutter-sm">{blocks}</div>;
}
