import { useMemo, useRef, useState } from 'react';
import { ArsenalConstellation } from '@/components/arsenal/ArsenalConstellation';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusDot } from '@/components/ui/StatusDot';
import { ALL_ARSENAL_TOOLS, ARSENAL_MODULES } from '@/data/arsenal';
import {
  ScrollTrigger,
  useGsapContext,
  usePrefersReducedMotion,
} from '@/motion';
import type { ArsenalGroupId, ArsenalTool } from '@/types/portfolio';

/**
 * Section 03: Technical Arsenal Constellation.
 * Sticky left constellation + contextual inspector paired with four
 * scroll-linked domain chapters on the right.
 */
export function ArsenalSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [activeDomain, setActiveDomain] = useState<ArsenalGroupId>('languages');
  const [isolatedDomain, setIsolatedDomain] = useState<ArsenalGroupId | null>(null);
  const [selectedTool, setSelectedTool] = useState<ArsenalTool>(ALL_ARSENAL_TOOLS[0]);
  const [manualSelection, setManualSelection] = useState(false);

  const toolById = useMemo(() => {
    const map = new Map<string, ArsenalTool>();
    for (const t of ALL_ARSENAL_TOOLS) map.set(t.id, t);
    return map;
  }, []);

  // Scroll-linked domain chapter progression via GSAP ScrollTrigger
  useGsapContext(
    () => {
      if (reducedMotion) return;

      const triggers: ScrollTrigger[] = [];
      for (const mod of ARSENAL_MODULES) {
        const el = document.getElementById(`arsenal-chapter-${mod.id}`);
        if (!el) continue;

        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 38%',
          onEnter: () => {
            setActiveDomain(mod.id);
            if (!manualSelection) {
              setSelectedTool(mod.tools[0]);
            }
          },
          onEnterBack: () => {
            setActiveDomain(mod.id);
            if (!manualSelection) {
              setSelectedTool(mod.tools[0]);
            }
          },
        });
        triggers.push(st);
      }

      return () => {
        for (const st of triggers) st.kill();
      };
    },
    sectionRef,
    [reducedMotion, manualSelection],
  );

  function handleSelectTool(tool: ArsenalTool) {
    setManualSelection(true);
    setSelectedTool(tool);
    setActiveDomain(tool.groupId);
  }

  function handleIsolateDomain(domain: ArsenalGroupId | null) {
    setIsolatedDomain(domain);
    if (domain) {
      setActiveDomain(domain);
      const mod = ARSENAL_MODULES.find((m) => m.id === domain);
      if (mod && mod.tools.length > 0) {
        setManualSelection(true);
        setSelectedTool(mod.tools[0]);
      }
    }
  }

  const relatedTools = selectedTool.relatedIds
    .map((id) => toolById.get(id))
    .filter((t): t is ArsenalTool => Boolean(t));

  const visibleModules = isolatedDomain
    ? ARSENAL_MODULES.filter((m) => m.id === isolatedDomain)
    : ARSENAL_MODULES;

  return (
    <section
      ref={sectionRef}
      id="arsenal"
      aria-labelledby="arsenal-heading"
      className="flex flex-col gap-gutter-xl py-gutter-2xl md:py-section border-t border-outline-variant scroll-mt-24"
    >
      <SectionHeader
        sectionCode="03 // ARSENAL"
        tagLabel="TECHNICAL CONSTELLATION"
        title="TECHNICAL ARSENAL"
        subtitle="Connected languages, security tooling, workstation environment, and applied domains."
        headingId="arsenal-heading"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left 7 cols (Sticky on Desktop): Interactive Constellation + Contextual Inspector */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md lg:sticky lg:top-24">
          <ArsenalConstellation
            activeDomain={activeDomain}
            isolatedDomain={isolatedDomain}
            selectedToolId={selectedTool.id}
            onSelectTool={handleSelectTool}
            onIsolateDomain={handleIsolateDomain}
          />

          {/* Contextual Tool Inspector */}
          <Card variant="outlined" padding="lg" className="flex flex-col gap-gutter-md">
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div className="flex items-center gap-gutter-xs">
                <StatusDot pulse={false} />
                <span className="font-label text-label-sm text-secondary-text uppercase">
                  NODE INSPECTOR
                </span>
              </div>
              <Badge variant="muted" chamfered>
                {selectedTool.group}
              </Badge>
            </header>

            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface-container">
                {selectedTool.name}
              </h2>
              <p
                aria-live="polite"
                className="font-body text-body-md text-muted-text text-pretty"
              >
                {selectedTool.note}
              </p>
            </div>

            {relatedTools.length > 0 && (
              <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-secondary-text uppercase">
                  CONNECTED NODES
                </span>
                <div className="flex flex-wrap gap-gutter-xs">
                  {relatedTools.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => handleSelectTool(rel)}
                      className="min-h-[36px] px-gutter-sm py-gutter-xs bg-background border border-outline-variant font-label text-label-sm text-on-surface-container hover:border-acid-lime hover:text-acid-lime uppercase transition-colors duration-state-change"
                    >
                      {rel.name} →
                    </button>
                  ))}
                </div>
              </div>
            )}

            <footer className="pt-gutter-xs border-t border-outline-variant flex items-center justify-between">
              <span className="font-label text-label-sm text-secondary-text uppercase">
                {manualSelection ? 'LOCKED ON SELECTION' : 'SYNCED WITH SCROLL CHAPTER'}
              </span>
              <div className="flex items-center gap-gutter-sm">
                {manualSelection && (
                  <button
                    type="button"
                    onClick={() => setManualSelection(false)}
                    className="font-label text-label-sm text-acid-lime hover:underline uppercase"
                  >
                    RESYNC SCROLL
                  </button>
                )}
                <Icon name="terminal" size={16} className="text-acid-lime" />
              </div>
            </footer>
          </Card>
        </div>

        {/* Right 5 cols: Four Scroll-Linked Domain Chapters */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
          {visibleModules.map((mod) => {
            const isChapterActive =
              (isolatedDomain ?? activeDomain) === mod.id;

            return (
              <Card
                key={mod.id}
                id={`arsenal-chapter-${mod.id}`}
                as="article"
                variant={isChapterActive ? 'accent' : 'outlined'}
                padding="lg"
                className="flex flex-col gap-gutter-md transition-colors duration-surface-enter lg:min-h-[280px] scroll-mt-28"
              >
                <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 inline-block ${
                        isChapterActive ? 'bg-acid-lime' : 'bg-outline'
                      }`}
                    />
                    <h3 className="font-label text-label-md text-on-surface-container uppercase">
                      {mod.code}
                    </h3>
                  </div>
                  <span className="font-label text-label-sm text-secondary-text uppercase">
                    {mod.subtitle}
                  </span>
                </header>

                <p className="font-body text-body-md text-muted-text text-pretty">
                  {mod.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-gutter-sm pt-gutter-xs">
                  {mod.tools.map((tool) => {
                    const isSelected = selectedTool.id === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectTool(tool)}
                        className={`min-h-[44px] group text-left bg-background border rounded-none px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                          tool.wide ? 'sm:col-span-2 lg:col-span-1 xl:col-span-2' : ''
                        } ${
                          isSelected
                            ? 'border-acid-lime'
                            : 'border-outline-variant hover:border-acid-lime'
                        }`}
                      >
                        <span
                          className={`font-headline text-headline-md transition-colors duration-state-change ${
                            isSelected
                              ? 'text-acid-lime'
                              : 'text-on-surface-container group-hover:text-acid-lime'
                          }`}
                        >
                          {tool.name}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 shrink-0 transition-colors duration-state-change ${
                            isSelected
                              ? 'bg-acid-lime'
                              : 'bg-outline group-hover:bg-acid-lime'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
