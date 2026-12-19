import { useEffect, useRef, useState } from 'react';
import {
  OperatorTerminal,
  copyEmailToClipboard,
} from '@/components/contact/OperatorTerminal';
import { ExternalButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { PROFILE } from '@/data/profile';
import { Reveal } from '@/motion';

/**
 * Section 05: Contact / Communication Terminal.
 * Combines direct email/social channels with a functional TTY // 05 terminal
 * and closing OPERATOR identity signature.
 */
export function ContactSection() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function scheduleCopyReset() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
  }

  async function handleCopyEmail() {
    const ok = await copyEmailToClipboard();
    setCopyState(ok ? 'copied' : 'error');
    scheduleCopyReset();
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="flex flex-col gap-gutter-xl py-gutter-2xl md:py-section border-t border-outline-variant scroll-mt-24"
    >
      <SectionHeader
        sectionCode="05 // CONTACT"
        tagLabel="DIRECT CHANNEL"
        title="HAVE SOMETHING INTERESTING?"
        subtitle="Connect via the interactive terminal or use direct dispatch channels below."
        headingId="contact-heading"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 5 cols: Direct Channels + Closing Signature */}
        <Reveal direction="up" delay={40} className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-secondary-text uppercase">
              PRIMARY DISPATCH
            </span>

            <div className="flex flex-col gap-gutter-sm">
              <ExternalButtonLink
                href={`mailto:${PROFILE.email}`}
                target="_self"
                rel={undefined}
                variant="primary"
                size="md"
                className="justify-between"
              >
                <span className="inline-flex items-center gap-gutter-sm">
                  <Icon name="mail" size={18} />
                  <span>Send an email</span>
                </span>
                <Icon name="arrow_forward" size={18} />
              </ExternalButtonLink>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className={`min-h-[44px] w-full inline-flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm bg-surface-container border rounded-none font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                  copyState === 'copied'
                    ? 'border-acid-lime text-acid-lime'
                    : copyState === 'error'
                      ? 'border-error text-error'
                      : 'border-outline-variant text-on-surface hover:border-acid-lime hover:text-acid-lime'
                }`}
              >
                <span className="inline-flex items-center gap-gutter-sm truncate">
                  <Icon name="content_copy" size={16} />
                  <span className="truncate">
                    {copyState === 'copied'
                      ? 'ADDRESS COPIED'
                      : copyState === 'error'
                        ? 'CLIPBOARD BLOCKED — USE MAILTO'
                        : PROFILE.email}
                  </span>
                </span>
                <span className="uppercase text-secondary-text shrink-0">COPY</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-secondary-text uppercase">
              EXTERNAL PROFILES
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter-sm">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-surface-container border border-outline-variant rounded-none p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change hover:border-acid-lime"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-label text-label-sm text-secondary-text uppercase">
                    CODE // REPOSITORIES
                  </span>
                  <span className="font-headline text-headline-md text-on-surface-container group-hover:text-acid-lime transition-colors duration-state-change">
                    GitHub
                  </span>
                  <span className="font-label text-label-sm text-muted-text truncate">
                    @{PROFILE.githubUsername}
                  </span>
                </div>
                <Icon
                  name="north_east"
                  size={20}
                  className="text-secondary-text group-hover:text-acid-lime transition-colors duration-state-change shrink-0"
                />
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-surface-container border border-outline-variant rounded-none p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change hover:border-acid-lime"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <span className="font-label text-label-sm text-secondary-text uppercase">
                    NETWORK // PROFILE
                  </span>
                  <span className="font-headline text-headline-md text-on-surface-container group-hover:text-acid-lime transition-colors duration-state-change">
                    LinkedIn
                  </span>
                  <span className="font-label text-label-sm text-muted-text truncate">
                    in/{PROFILE.linkedinHandle}
                  </span>
                </div>
                <Icon
                  name="north_east"
                  size={20}
                  className="text-secondary-text group-hover:text-acid-lime transition-colors duration-state-change shrink-0"
                />
              </a>
            </div>
          </div>

          {/* Closing OPERATOR Identity Signature */}
          <Card variant="outlined" padding="md" className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-acid-lime uppercase">
                {PROFILE.monogram} // {PROFILE.brand}
              </span>
              <span className="font-label text-label-sm text-secondary-text uppercase">
                END OF WORKSPACE
              </span>
            </div>
            <p className="font-headline text-headline-md text-on-surface">
              {PROFILE.fullName}
            </p>
            <p className="font-label text-label-sm text-muted-text uppercase">
              {PROFILE.tagline}
            </p>
          </Card>
        </Reveal>

        {/* Right 7 cols: Interactive TTY // 05 Terminal */}
        <Reveal direction="up" delay={100} className="lg:col-span-7">
          <OperatorTerminal
            onCopySuccess={() => {
              setCopyState('copied');
              scheduleCopyReset();
            }}
          />
        </Reveal>
      </div>
    </section>
  );
}
