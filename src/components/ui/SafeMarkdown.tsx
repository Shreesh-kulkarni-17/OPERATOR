import { Fragment, type ReactNode } from 'react';

interface SafeMarkdownProps {
  markdown: string;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Parses inline markdown (links, inline code, bold) into safe React nodes.
 * Never interprets or executes raw HTML or javascript: URLs.
 */
function renderInline(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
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
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (isSafeHttpUrl(href)) {
          tokens.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-acid-lime underline underline-offset-2 hover:text-on-acid-lime-muted"
            >
              {label}
            </a>,
          );
        } else {
          tokens.push(<Fragment key={key++}>{label}</Fragment>);
        }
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
 * Strips/escapes raw HTML tags by rendering strictly as plain text or structured JSX blocks.
 */
export function SafeMarkdown({ markdown }: SafeMarkdownProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip standalone HTML comments or raw HTML lines safely
    if (/^\s*<!--.*-->\s*$/.test(line) || /^\s*<\/?[a-zA-Z][^>]*>\s*$/.test(line)) {
      i++;
      continue;
    }

    // Fenced code block
    if (line.trimStart().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={blockKey++}
          className="bg-surface-container border border-outline-variant p-gutter-md font-label text-label-sm text-acid-lime overflow-x-auto"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2].replace(/<[^>]+>/g, ''));
      if (level === 1) {
        blocks.push(
          <h4
            key={blockKey++}
            className="font-headline text-headline-md text-on-surface pt-gutter-xs"
          >
            {content}
          </h4>,
        );
      } else {
        blocks.push(
          <h5
            key={blockKey++}
            className="font-label text-label-md text-acid-lime uppercase pt-gutter-xs"
          >
            {content}
          </h5>,
        );
      }
      i++;
      continue;
    }

    // Bullet list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const text = lines[i].replace(/^\s*[-*+]\s+/, '').replace(/<[^>]+>/g, '');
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

    // Paragraph
    const cleanText = line.replace(/<[^>]+>/g, '').trim();
    if (cleanText) {
      blocks.push(
        <p key={blockKey++} className="font-body text-body-md text-muted-text text-pretty">
          {renderInline(cleanText)}
        </p>,
      );
    }
    i++;
  }

  return <div className="flex flex-col gap-gutter-sm">{blocks}</div>;
}
