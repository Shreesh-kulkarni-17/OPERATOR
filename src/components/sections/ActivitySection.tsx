import { useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button, ExternalButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ACTIVITY_ENTRIES } from '@/data/activity';
import {
  PanelTransition,
  ScrollTrigger,
  useGsapContext,
  usePrefersReducedMotion,
} from '@/motion';
import type { SectionId } from '@/types/navigation';
import type { ActivityCategory } from '@/types/portfolio';

type FilterCategory = 'ALL' | ActivityCategory;

interface ActivitySectionProps {
  onNavigateSection?: (sectionId: SectionId) => void;
}

const CATEGORIES: readonly { key: FilterCategory; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'PROJECT', label: 'Projects' },
  { key: 'SYSTEM', label: 'System' },
  { key: 'LEARNING', label: 'Learning' },
  { key: 'EXPERIMENT', label: 'Experiments' },
];

function getCategoryStyle(category: ActivityCategory) {
  switch (category) {
    case 'PROJECT':
      return { badge: 'muted' as const, markerShape: 'rounded-none' };
    case 'SYSTEM':
      return { badge: 'status' as const, markerShape: 'rounded-none' };
    case 'LEARNING':
      return { badge: 'outline' as const, markerShape: 'rotate-45' };
    case 'EXPERIMENT':
      return { badge: 'high' as const, markerShape: 'rounded-full' };
  }
}

/**
 * Section 04: Operational Activity Trace.
 * GSAP ScrollTrigger-scrubbed timeline rail, viewport-driven event activation,
 * and inline expandable event dossiers.
 */
export function ActivitySection({ onNavigateSection }: ActivitySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);
  const signalHeadRef = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [filter, setFilter] = useState<FilterCategory>('ALL');
  const [activeEventId, setActiveEventId] = useState<string>(ACTIVITY_ENTRIES[0].id);
  const [expandedId, setExpandedId] = useState<string | null>(ACTIVITY_ENTRIES[0].id);

  const visibleEntries =
    filter === 'ALL'
      ? ACTIVITY_ENTRIES
      : ACTIVITY_ENTRIES.filter((entry) => entry.category === filter);

  // Scrubbed timeline progress + viewport-driven event activation
  useGsapContext(
    () => {
      if (reducedMotion) return;

      const timelineEl = timelineRef.current;
      const spineEl = spineRef.current;
      const headEl = signalHeadRef.current;
      if (!timelineEl || !spineEl) return;

      const triggers: ScrollTrigger[] = [];

      const railTrigger = ScrollTrigger.create({
        trigger: timelineEl,
        start: 'top 70%',
        end: 'bottom 55%',
        scrub: 0.35,
        onUpdate: (self) => {
          const p = Math.min(1, Math.max(0.04, self.progress));
          spineEl.style.transform = `scaleY(${p.toFixed(4)})`;
          if (headEl) {
            headEl.style.top = `${(p * 100).toFixed(2)}%`;
          }
        },
      });
      triggers.push(railTrigger);

      for (const entry of visibleEntries) {
        const el = document.getElementById(`trace-event-${entry.id}`);
        if (!el) continue;
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveEventId(entry.id),
          onEnterBack: () => setActiveEventId(entry.id),
        });
        triggers.push(st);
      }

      return () => {
        for (const st of triggers) st.kill();
      };
    },
    sectionRef,
    [reducedMotion, visibleEntries],
  );

  function toggleEvent(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
    setActiveEventId(id);
  }

  return (
    <section
      ref={sectionRef}
      id="activity"
      aria-labelledby="activity-heading"
      className="flex flex-col gap-gutter-xl py-gutter-2xl md:py-section border-t border-outline-variant scroll-mt-24"
    >
      <SectionHeader
        sectionCode="04 // ACTIVITY LOG"
        tagLabel="OPERATIONAL TRACE"
        title="ACTIVITY LOG"
        subtitle="Chronological trace of projects, workstation configuration, and technical exploration."
        headingId="activity-heading"
        rightSlot={
          <div
            className="flex flex-wrap items-center gap-gutter-xs"
            role="group"
            aria-label="Filter activity entries"
          >
            {CATEGORIES.map((cat) => {
              const active = filter === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(cat.key);
                    const next =
                      cat.key === 'ALL'
                        ? ACTIVITY_ENTRIES
                        : ACTIVITY_ENTRIES.filter((e) => e.category === cat.key);
                    if (next.length > 0) {
                      setActiveEventId(next[0].id);
                    }
                  }}
                  className={`min-h-[36px] px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ease-state-change ${
                    active
                      ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                      : 'bg-surface-container text-secondary-text border-outline-variant hover:text-on-surface hover:border-acid-lime'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Vertical Operational Trace */}
      <div
        ref={timelineRef}
        aria-label="Operational activity timeline"
        className="relative pl-gutter-lg md:pl-gutter-xl border-l border-outline-variant flex flex-col gap-gutter-md"
      >
        {/* Scrubbed acid-lime signal rail */}
        <div
          ref={spineRef}
          aria-hidden="true"
          className="absolute left-[-1px] top-0 bottom-0 w-[2px] bg-acid-lime origin-top pointer-events-none"
          style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0.06)' }}
        />
        {!reducedMotion && (
          <span
            ref={signalHeadRef}
            aria-hidden="true"
            className="absolute left-[-5px] w-2.5 h-2.5 bg-acid-lime border border-background pointer-events-none"
            style={{ top: '4%' }}
          />
        )}

        {visibleEntries.map((entry) => {
          const isActive = activeEventId === entry.id;
          const isExpanded = expandedId === entry.id;
          const style = getCategoryStyle(entry.category);
          const dossierId = `dossier-${entry.id}`;

          return (
            <Card
              key={entry.id}
              id={`trace-event-${entry.id}`}
              as="article"
              variant={isExpanded || isActive ? 'accent' : 'outlined'}
              padding="none"
              className="relative transition-colors duration-state-change"
            >
              {/* Distinct Event Marker on Rail */}
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 absolute -left-gutter-lg md:-left-gutter-xl top-6 -translate-x-1/2 border transition-colors duration-state-change ${style.markerShape} ${
                  isExpanded || isActive
                    ? 'bg-acid-lime border-background'
                    : 'bg-background border-outline'
                }`}
              />

              {/* Event Trigger Header */}
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={dossierId}
                onClick={() => toggleEvent(entry.id)}
                className="w-full text-left p-gutter-lg flex flex-col gap-gutter-sm hover:bg-surface-container-high/25 transition-colors duration-state-change"
              >
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-outline-variant">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="font-label text-label-sm text-acid-lime uppercase tabular-nums">
                      {entry.code}
                    </span>
                    <span className="font-label text-label-md text-on-surface-container tabular-nums uppercase">
                      {entry.dateLabel}
                    </span>
                    <Badge variant={style.badge} chamfered>
                      {entry.category}
                    </Badge>
                  </div>

                  <span className="font-label text-label-sm text-secondary-text uppercase">
                    {isExpanded ? '[- COLLAPSE]' : '[+ INSPECT]'}
                  </span>
                </div>

                <h2
                  className={`font-headline text-headline-md transition-colors duration-state-change ${
                    isExpanded || isActive
                      ? 'text-acid-lime'
                      : 'text-on-surface-container'
                  }`}
                >
                  {entry.title}
                </h2>

                <p className="font-body text-body-md text-muted-text max-w-prose text-pretty">
                  {entry.summary}
                </p>
              </button>

              {/* Inline Event Dossier */}
              <PanelTransition open={isExpanded}>
                <div
                  id={dossierId}
                  className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant bg-background/60 flex flex-col gap-gutter-md"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
                    <div className="md:col-span-8 flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-acid-lime uppercase">
                        TECHNICAL CONTEXT
                      </span>
                      <p className="font-body text-body-md text-muted-text text-pretty">
                        {entry.technicalContext}
                      </p>
                    </div>

                    <div className="md:col-span-4 flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-secondary-text uppercase">
                        TIMESTAMP PRECISION
                      </span>
                      <span className="font-label text-label-md text-on-surface uppercase tabular-nums">
                        {entry.dateLabel} ({entry.datePrecision})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-secondary-text uppercase">
                      TOOLS &amp; ENVIRONMENT
                    </span>
                    <div className="flex flex-wrap gap-gutter-xs">
                      {entry.tools.map((tool) => (
                        <span
                          key={tool}
                          className="font-label text-label-sm text-on-surface-container bg-surface-container border border-outline-variant px-gutter-sm py-gutter-xs uppercase"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      {entry.repoUrl && (
                        <ExternalButtonLink
                          href={entry.repoUrl}
                          variant="primary"
                          size="sm"
                        >
                          <span>GitHub Repo</span>
                          <Icon name="north_east" size={14} />
                        </ExternalButtonLink>
                      )}
                      {entry.repoName && onNavigateSection && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onNavigateSection('projects')}
                        >
                          <span>Open Repository Index</span>
                          <Icon name="arrow_forward" size={14} />
                        </Button>
                      )}
                      {entry.hasArsenalLink && onNavigateSection && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onNavigateSection('arsenal')}
                        >
                          <span>Inspect Arsenal</span>
                          <Icon name="arrow_forward" size={14} />
                        </Button>
                      )}
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setExpandedId(null)}
                    >
                      <span>Collapse</span>
                    </Button>
                  </div>
                </div>
              </PanelTransition>
            </Card>
          );
        })}
      </div>

      <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
        <span className="font-label text-label-sm text-secondary-text uppercase">
          GROUNDED MILESTONES // REPOSITORIES &amp; WORKBENCH
        </span>
        <span className="font-label text-label-sm text-muted-text uppercase tabular-nums">
          {visibleEntries.length}{' '}
          {visibleEntries.length === 1 ? 'EVENT' : 'EVENTS'} SHOWN
        </span>
      </div>
    </section>
  );
}
