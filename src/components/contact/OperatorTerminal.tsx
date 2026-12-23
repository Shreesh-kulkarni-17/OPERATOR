import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { StatusDot } from '@/components/ui/StatusDot';
import { PROFILE } from '@/data/profile';

export interface TerminalEntry {
  id: number;
  command?: string;
  lines: readonly {
    text: string;
    tone?: 'normal' | 'accent' | 'muted' | 'error';
    href?: string;
    external?: boolean;
  }[];
}

const QUICK_COMMANDS = [
  'help',
  'whoami',
  'email',
  'linkedin',
  'github',
  'copy',
  'clear',
] as const;

interface OperatorTerminalProps {
  onCopySuccess?: () => void;
}

export async function copyEmailToClipboard(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      return true;
    } catch {
      // Fall through to legacy textarea fallback
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = PROFILE.email;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Interactive TTY // 05 communication terminal.
 * Supports typed commands, Up/Down history, clickable quick-command chips,
 * and real async clipboard feedback.
 */
export function OperatorTerminal({ onCopySuccess }: OperatorTerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [statusBadge, setStatusBadge] = useState<'READY' | 'COPIED' | 'ERROR'>('READY');
  const [announcement, setAnnouncement] = useState('');

  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 1,
      lines: [
        { text: 'OPERATOR COMMUNICATION INTERFACE // TTY 05', tone: 'accent' },
        { text: 'Type "help" or select a quick command below.', tone: 'muted' },
      ],
    },
  ]);

  const nextIdRef = useRef(2);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = outputRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  async function executeCommand(rawCmd: string) {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);
    setInput('');

    if (cmd === 'clear') {
      setEntries([]);
      setStatusBadge('READY');
      setAnnouncement('Terminal output cleared.');
      return;
    }

    let lines: TerminalEntry['lines'];

    switch (cmd) {
      case 'help':
        lines = [
          { text: 'AVAILABLE COMMANDS:', tone: 'accent' },
          { text: '  help      — show available commands', tone: 'normal' },
          { text: '  whoami    — display verified operator profile', tone: 'normal' },
          { text: '  email     — display direct email address', tone: 'normal' },
          { text: '  linkedin  — display LinkedIn profile link', tone: 'normal' },
          { text: '  github    — display GitHub profile link', tone: 'normal' },
          { text: '  copy      — copy email address to clipboard', tone: 'normal' },
          { text: '  clear     — clear terminal output', tone: 'normal' },
        ];
        break;

      case 'whoami':
        lines = [
          { text: `OPERATOR : ${PROFILE.fullName}`, tone: 'accent' },
          ...PROFILE.matrix.map((m) => ({
            text: `${m.label.padEnd(13, ' ')}: ${m.value}`,
            tone: 'normal' as const,
          })),
        ];
        break;

      case 'email':
        lines = [
          { text: 'DIRECT EMAIL:', tone: 'muted' },
          {
            text: PROFILE.email,
            tone: 'accent',
            href: `mailto:${PROFILE.email}`,
            external: false,
          },
        ];
        break;

      case 'linkedin':
        lines = [
          { text: 'LINKEDIN PROFILE:', tone: 'muted' },
          {
            text: PROFILE.linkedinUrl,
            tone: 'accent',
            href: PROFILE.linkedinUrl,
            external: true,
          },
        ];
        break;

      case 'github':
        lines = [
          { text: 'GITHUB PROFILE:', tone: 'muted' },
          {
            text: PROFILE.githubUrl,
            tone: 'accent',
            href: PROFILE.githubUrl,
            external: true,
          },
        ];
        break;

      case 'copy': {
        const ok = await copyEmailToClipboard();
        if (ok) {
          setStatusBadge('COPIED');
          onCopySuccess?.();
          lines = [
            { text: `COPIED TO CLIPBOARD: ${PROFILE.email}`, tone: 'accent' },
          ];
        } else {
          setStatusBadge('ERROR');
          lines = [
            {
              text: `CLIPBOARD UNAVAILABLE — COPY MANUALLY: ${PROFILE.email}`,
              tone: 'error',
            },
          ];
        }
        break;
      }

      default:
        lines = [
          {
            text: `UNKNOWN COMMAND: "${trimmed}". Type "help" for available commands.`,
            tone: 'error',
          },
        ];
        break;
    }

    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command: trimmed, lines }]);
    setAnnouncement(lines.map((l) => l.text).join(' '));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void executeCommand(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  }

  return (
    <div className="bg-surface-container border border-outline-variant rounded-none flex flex-col">
      {/* Terminal Title Bar */}
      <div className="bg-background border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
        <div className="inline-flex items-center gap-gutter-sm">
          <StatusDot pulse={false} />
          <span className="font-label text-label-md text-acid-lime uppercase">
            CONNECTION AVAILABLE
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span
            className={`font-label text-label-sm uppercase ${
              statusBadge === 'ERROR' ? 'text-error' : 'text-acid-lime'
            }`}
          >
            {statusBadge}
          </span>
          <span className="font-label text-label-sm text-secondary-text uppercase">
            TTY // 05
          </span>
        </div>
      </div>

      {/* Quick-Command Bar */}
      <div
        className="px-gutter-md py-gutter-sm border-b border-outline-variant bg-background/50 flex flex-wrap items-center gap-gutter-xs"
        role="group"
        aria-label="Quick terminal commands"
      >
        <span className="font-label text-label-sm text-secondary-text uppercase mr-gutter-xs">
          CMD:
        </span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => void executeCommand(cmd)}
            className="min-h-[34px] px-gutter-sm py-gutter-xs bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface-container hover:border-acid-lime hover:text-acid-lime uppercase transition-colors duration-state-change"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Scrollable Output Log */}
      <div
        ref={outputRef}
        onClick={() => {
          const selection = window.getSelection()?.toString();
          if (!selection) inputRef.current?.focus();
        }}
        className="p-gutter-md h-72 overflow-y-auto flex flex-col gap-gutter-sm font-label text-label-sm cursor-text"
      >
        {entries.length === 0 && (
          <span className="text-secondary-text">
            Output cleared. Type &quot;help&quot; to list commands.
          </span>
        )}
        {entries.map((entry) => (
          <div key={entry.id} className="flex flex-col gap-gutter-xs">
            {entry.command && (
              <div className="text-on-surface flex items-center gap-gutter-xs">
                <span className="text-acid-lime">$</span>
                <span>{entry.command}</span>
              </div>
            )}
            {entry.lines.map((line, i) => {
              const toneClass =
                line.tone === 'accent'
                  ? 'text-acid-lime'
                  : line.tone === 'error'
                    ? 'text-error'
                    : line.tone === 'muted'
                      ? 'text-secondary-text'
                      : 'text-muted-text';

              if (line.href) {
                return (
                  <div key={i} className="break-all">
                    <a
                      href={line.href}
                      target={line.external ? '_blank' : undefined}
                      rel={line.external ? 'noopener noreferrer' : undefined}
                      className="text-acid-lime underline underline-offset-2 hover:text-on-acid-lime-muted"
                    >
                      {line.text}
                    </a>
                  </div>
                );
              }

              return (
                <div key={i} className={`whitespace-pre-wrap break-words ${toneClass}`}>
                  {line.text}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Live region for screen readers */}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {/* Command Input Form */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-outline-variant bg-background px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"
      >
        <label htmlFor="operator-terminal-input" className="sr-only">
          Terminal command input
        </label>
        <span aria-hidden="true" className="font-label text-label-md text-acid-lime">
          $
        </span>
        <input
          ref={inputRef}
          id="operator-terminal-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type command (help, whoami, email, copy...)"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="flex-1 min-w-0 bg-transparent border-0 p-0 font-label text-label-md text-on-surface placeholder:text-secondary-text focus:ring-0 focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[34px] px-gutter-sm py-gutter-xs bg-acid-lime text-on-acid-lime font-label text-label-sm uppercase hover:bg-on-acid-lime-muted transition-colors duration-state-change"
        >
          RUN
        </button>
      </form>
    </div>
  );
}
