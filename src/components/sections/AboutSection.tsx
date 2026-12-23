import { useEffect, useMemo, useRef, useState } from 'react';
import { InteractiveTopology } from '@/components/hero/InteractiveTopology';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import {
  PROFILE,
  TOPOLOGY_NODES,
  type ArchitectureLens,
  type TopologyNode,
} from '@/data/profile';
import {
  AlgorithmicNameReveal,
  DecodeText,
  gsap,
  useGsapContext,
  useMagnetic,
  usePrefersReducedMotion,
} from '@/motion';
import type { SectionId } from '@/types/navigation';

interface AboutSectionProps {
  onNavigateSection: (sectionId: SectionId) => void;
  onReplayBuild?: () => void;
  bootDone: boolean;
}

/**
 * Section 01: Pinned GSAP Launchpad + Algorithmic Name Reveal +
 * Interactive Signal & Architecture Workbench (no quiz/gating).
 */
export function AboutSection({
  onNavigateSection,
  onReplayBuild,
  bootDone,
}: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroLayerRef = useRef<HTMLDivElement | null>(null);
  const compactBarRef = useRef<HTMLDivElement | null>(null);
  const workbenchRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const exploreMagneticRef = useMagnetic<HTMLButtonElement>({ strength: 4 });
  const reducedMotion = usePrefersReducedMotion();

  const [replayCount, setReplayCount] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('sys');
  const [activeLens, setActiveLens] = useState<ArchitectureLens>('ALL');
  const [tracing, setTracing] = useState(false);

  const lensNodes = useMemo(
    () =>
      activeLens === 'ALL'
        ? TOPOLOGY_NODES
        : TOPOLOGY_NODES.filter((n) => n.lenses.includes(activeLens)),
    [activeLens],
  );

  const selectedNode: TopologyNode = useMemo(
    () =>
      TOPOLOGY_NODES.find((n) => n.id === selectedNodeId) ?? TOPOLOGY_NODES[0],
    [selectedNodeId],
  );

  // Automated signal traversal across nodes in the active lens (never navigates away)
  useEffect(() => {
    if (!tracing || lensNodes.length === 0) return;

    const intervalMs = reducedMotion ? 900 : 650;
    const timer = window.setInterval(() => {
      setSelectedNodeId((prevId) => {
        const idx = lensNodes.findIndex((n) => n.id === prevId);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % lensNodes.length;
        return lensNodes[nextIdx].id;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [tracing, lensNodes, reducedMotion]);

  function handleSelectNode(id: string) {
    setTracing(false);
    setSelectedNodeId(id);
  }

  function handleSelectLens(lens: ArchitectureLens) {
    setActiveLens(lens);
    const matching =
      lens === 'ALL'
        ? TOPOLOGY_NODES
        : TOPOLOGY_NODES.filter((n) => n.lenses.includes(lens));
    if (matching.length > 0 && !matching.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(matching[0].id);
    }
  }

  function handleToggleTrace() {
    setTracing((prev) => !prev);
  }

  function handleTraceFromHero() {
    setTracing(true);
    workbenchRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }

  // 1. Hero entrance choreography after BootSequence
  useGsapContext(
    () => {
      if (reducedMotion || !bootDone) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-badge-row', {
        y: -12,
        opacity: 0,
        duration: 0.4,
      })
        .from(
          '.hero-subtitle-reveal',
          {
            y: 22,
            opacity: 0,
            duration: 0.55,
          },
          '+=0.35',
        )
        .from(
          '.hero-body-reveal',
          {
            y: 16,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
          },
          '-=0.25',
        );
    },
    sectionRef,
    [bootDone, reducedMotion],
  );

  // 2. Scroll-scrubbed Hero -> Architecture Workbench transformation
  useGsapContext(
    () => {
      if (reducedMotion) return;

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const stage = stageRef.current;
        const heroLayer = heroLayerRef.current;
        const compactBar = compactBarRef.current;
        const workbench = workbenchRef.current;
        const progBar = progressBarRef.current;
        if (!stage || !heroLayer || !compactBar || !workbench) return;

        gsap.set(compactBar, { opacity: 0, y: -12 });
        gsap.set(workbench, { opacity: 0.3, y: 38, scale: 0.985 });

        const scrubTl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 76px',
            end: '+=105%',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progBar) {
                progBar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        scrubTl
          .to(
            heroLayer,
            {
              y: -34,
              scale: 0.95,
              opacity: 0.18,
              duration: 0.5,
              ease: 'none',
            },
            0,
          )
          .to(
            compactBar,
            {
              opacity: 1,
              y: 0,
              duration: 0.35,
              ease: 'power2.out',
            },
            0.15,
          )
          .to(
            workbench,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.55,
              ease: 'power2.out',
            },
            0.2,
          );
      });

      mm.add('(max-width: 767px)', () => {
        const workbench = workbenchRef.current;
        if (!workbench) return;

        gsap.from(workbench, {
          y: 24,
          opacity: 0.25,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: workbench,
            start: 'top 86%',
            end: 'top 45%',
            scrub: 0.5,
          },
        });
      });

      return () => mm.revert();
    },
    sectionRef,
    [reducedMotion],
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="hero-heading"
      className="relative pt-gutter-md md:pt-gutter-lg pb-gutter-2xl md:pb-section scroll-mt-24"
    >
      <div
        ref={stageRef}
        className="flex flex-col gap-gutter-xl md:gap-gutter-2xl relative"
      >
        {/* Pinned Launchpad Telemetry Bar */}
        <div
          ref={compactBarRef}
          className="hidden md:flex items-center justify-between border-b border-outline-variant pb-gutter-sm"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="w-2 h-2 bg-acid-lime inline-block" aria-hidden="true" />
            <span className="font-label text-label-sm text-acid-lime uppercase">
              01 // LAUNCHPAD
            </span>
            <span className="font-label text-label-sm text-secondary-text uppercase">
              {PROFILE.fullName.toUpperCase()} — SYSTEMS &amp; SECURITY
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-secondary-text uppercase">
              SCROLL PROGRESS
            </span>
            <div className="w-24 h-1 bg-surface-container border border-outline-variant overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-acid-lime origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>

        {/* Act 1: Hero Statement + Algorithmic Name Resolution */}
        <div
          ref={heroLayerRef}
          className="flex flex-col items-center text-center max-w-3xl mx-auto gap-gutter-lg pt-gutter-sm md:pt-gutter-md"
        >
          <div className="hero-badge-row flex flex-wrap items-center justify-center gap-gutter-sm">
            <Badge variant="status" withDot role="status">
              <DecodeText text={PROFILE.focusBadge} delay={60} ready={bootDone} />
            </Badge>
            <Badge variant="muted" chamfered>
              <DecodeText text={PROFILE.identityBadge} delay={140} ready={bootDone} />
            </Badge>
            <button
              type="button"
              onClick={() => setReplayCount((c) => c + 1)}
              className="px-gutter-sm py-gutter-xs bg-surface-container border border-outline-variant font-label text-label-sm text-secondary-text hover:text-acid-lime hover:border-acid-lime uppercase transition-colors duration-state-change"
              title="Replay name decryption sequence"
            >
              [REPLAY DECRYPT]
            </button>
            {onReplayBuild && (
              <button
                type="button"
                onClick={onReplayBuild}
                className="px-gutter-sm py-gutter-xs bg-surface-container border border-outline-variant font-label text-label-sm text-acid-lime hover:border-acid-lime uppercase transition-colors duration-state-change"
                title="Replay multi-cursor self-building animation"
              >
                [REPLAY BUILD]
              </button>
            )}
          </div>

          <div className="flex flex-col items-center gap-gutter-md">
            <h1
              id="hero-heading"
              className="font-display text-display-lg-mobile md:text-display-lg text-on-surface uppercase text-balance"
            >
              <AlgorithmicNameReveal
                text={PROFILE.name}
                ready={bootDone}
                replayTrigger={replayCount}
              />
            </h1>

            <p className="hero-subtitle-reveal font-headline text-display-md-mobile md:text-display-md text-secondary-text text-balance">
              {PROFILE.tagline}
            </p>
          </div>

          <p className="hero-body-reveal font-body text-body-lg text-muted-text max-w-prose text-pretty">
            {PROFILE.bio}
          </p>

          <div className="hero-body-reveal flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
            <Button
              ref={exploreMagneticRef}
              variant="primary"
              size="md"
              onClick={() => onNavigateSection('projects')}
            >
              <span>Explore my work</span>
              <Icon name="arrow_forward" size={18} />
            </Button>

            <Button
              variant="outline"
              size="md"
              onClick={handleTraceFromHero}
            >
              <Icon name="terminal" size={16} />
              <span>Trace architecture</span>
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => onNavigateSection('contact')}
            >
              <span>Get in touch</span>
            </Button>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('projects')}
            className="hero-body-reveal inline-flex items-center gap-gutter-xs font-label text-label-sm text-secondary-text hover:text-acid-lime uppercase transition-colors duration-state-change"
          >
            <span>SCROLL TO LAUNCH WORKBENCH</span>
            <Icon name="expand_more" size={14} />
          </button>
        </div>

        {/* Act 2: System Telemetry // Architecture Workbench */}
        <div
          ref={workbenchRef}
          aria-label="System telemetry architecture workbench"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
        >
          {/* Left 7 cols: Operator Profile Matrix + Contextual Node Readout */}
          <Card
            as="article"
            variant="outlined"
            padding="lg"
            className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-between gap-gutter-md"
          >
            <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <Icon name="terminal" size={18} className="text-acid-lime" />
                <h2 className="font-label text-label-md text-on-surface-container uppercase">
                  SYSTEM TELEMETRY // ARCHITECTURE WORKBENCH
                </h2>
              </div>
              <span className="font-label text-label-sm text-secondary-text uppercase">
                {tracing ? 'SIGNAL TRACE ACTIVE' : 'DIRECT INSPECTION'}
              </span>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
              {PROFILE.matrix.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md"
                >
                  <dt className="font-label text-label-sm text-secondary-text uppercase">
                    {item.label}
                  </dt>
                  <dd className="font-headline text-headline-md text-on-surface-container">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Grounded Node Readout */}
            <div className="bg-background border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-sm text-acid-lime uppercase">
                  NODE // {selectedNode.code} · {selectedNode.label}
                </span>
                <span className="font-label text-label-sm text-secondary-text uppercase">
                  {selectedNode.domain}
                </span>
              </div>

              <p aria-live="polite" className="font-body text-body-md text-muted-text">
                {selectedNode.summary}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-secondary-text uppercase">
                    STACK: {selectedNode.tools}
                  </span>
                  <span className="font-label text-label-sm text-muted-text uppercase">
                    REPO: {selectedNode.relatedRepo}
                  </span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigateSection(selectedNode.workspaceSection)}
                >
                  <span>OPEN IN WORKSPACE</span>
                  <Icon name="arrow_forward" size={14} />
                </Button>
              </div>
            </div>
          </Card>

          {/* Right 5 cols: Interactive 5-Node Topology + Lenses + Trace */}
          <InteractiveTopology
            selectedNodeId={selectedNodeId}
            activeLens={activeLens}
            tracing={tracing}
            onSelectNode={handleSelectNode}
            onSelectLens={handleSelectLens}
            onToggleTrace={handleToggleTrace}
          />
        </div>
      </div>
    </section>
  );
}
