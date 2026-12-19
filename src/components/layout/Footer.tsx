import { PROFILE } from '@/data/profile';

interface FooterProps {
  sectionLabel: string;
}

/** Minimal editorial footer displaying workspace identifier and active section readout. */
export function Footer({ sectionLabel }: FooterProps) {
  return (
    <footer className="px-page-margin-mobile md:px-page-margin pb-gutter-lg">
      <div className="max-w-6xl mx-auto pt-gutter-md border-t border-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-sm text-secondary-text uppercase">
          {PROFILE.fullName.toUpperCase()} · OPERATOR WORKSPACE
        </span>
        <span
          aria-live="polite"
          className="font-label text-label-sm text-muted-text uppercase"
        >
          {sectionLabel}
        </span>
      </div>
    </footer>
  );
}
