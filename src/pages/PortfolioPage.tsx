import { Suspense, lazy, useEffect, type ReactNode } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { AppShellContext } from '@/components/layout/AppShell';
import { AboutSection } from '@/components/sections/AboutSection';
import { SectionBuilder } from '@/motion';

const ProjectsSection = lazy(() =>
  import('@/components/sections/ProjectsSection').then((m) => ({
    default: m.ProjectsSection,
  })),
);
const ArsenalSection = lazy(() =>
  import('@/components/sections/ArsenalSection').then((m) => ({
    default: m.ArsenalSection,
  })),
);
const ActivitySection = lazy(() =>
  import('@/components/sections/ActivitySection').then((m) => ({
    default: m.ActivitySection,
  })),
);
const ContactSection = lazy(() =>
  import('@/components/sections/ContactSection').then((m) => ({
    default: m.ContactSection,
  })),
);

function LazyMountNotifier({
  onMount,
  children,
}: {
  onMount: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    onMount();
  }, [onMount]);
  return <>{children}</>;
}

function SectionFallback({ id, label }: { id: string; label: string }) {
  return (
    <section
      id={id}
      aria-label={label}
      className="py-gutter-2xl md:py-section border-t border-outline-variant scroll-mt-24"
    >
      <div className="h-48 bg-surface-container border border-outline-variant animate-skeleton" />
    </section>
  );
}

/** Cohesive single-page scrolling OPERATOR portfolio experience. */
export function PortfolioPage() {
  const { scrollToSection, notifyLayoutSettled, replayBuild, replayTrigger, bootDone } =
    useOutletContext<AppShellContext>();

  return (
    <div className="flex flex-col">
      <AboutSection
        onNavigateSection={scrollToSection}
        onReplayBuild={replayBuild}
        bootDone={bootDone}
      />

      <SectionBuilder label="02 // REPOSITORY INDEX" replayTrigger={replayTrigger}>
        <Suspense fallback={<SectionFallback id="projects" label="Loading repositories" />}>
          <LazyMountNotifier onMount={notifyLayoutSettled}>
            <ProjectsSection onLayoutChange={notifyLayoutSettled} />
          </LazyMountNotifier>
        </Suspense>
      </SectionBuilder>

      <SectionBuilder label="03 // TECHNICAL ARSENAL" replayTrigger={replayTrigger}>
        <Suspense fallback={<SectionFallback id="arsenal" label="Loading arsenal" />}>
          <LazyMountNotifier onMount={notifyLayoutSettled}>
            <ArsenalSection />
          </LazyMountNotifier>
        </Suspense>
      </SectionBuilder>

      <SectionBuilder label="04 // ACTIVITY TRACE" replayTrigger={replayTrigger}>
        <Suspense fallback={<SectionFallback id="activity" label="Loading activity log" />}>
          <LazyMountNotifier onMount={notifyLayoutSettled}>
            <ActivitySection onNavigateSection={scrollToSection} />
          </LazyMountNotifier>
        </Suspense>
      </SectionBuilder>

      <SectionBuilder label="05 // CONTACT TERMINAL" replayTrigger={replayTrigger} isFinale>
        <Suspense fallback={<SectionFallback id="contact" label="Loading contact terminal" />}>
          <LazyMountNotifier onMount={notifyLayoutSettled}>
            <ContactSection />
          </LazyMountNotifier>
        </Suspense>
      </SectionBuilder>
    </div>
  );
}
