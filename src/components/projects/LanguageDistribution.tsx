import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import type { GitHubRepo } from '@/types/portfolio';

interface LanguageDistributionProps {
  repos: readonly GitHubRepo[];
  activeLanguage: string;
  onSelectLanguage: (language: string) => void;
}

interface LangSlice {
  language: string;
  count: number;
  percent: number;
}

const SEGMENT_TONES = [
  'bg-acid-lime',
  'bg-on-acid-lime-muted',
  'bg-muted-text',
  'bg-secondary-text',
  'bg-outline',
  'bg-surface-container-high',
] as const;

/**
 * Interactive primary-language breakdown derived strictly from retrieved repo counts.
 * Explicitly distinguishes repository count from code byte size.
 */
export function LanguageDistribution({
  repos,
  activeLanguage,
  onSelectLanguage,
}: LanguageDistributionProps) {
  const slices = useMemo<LangSlice[]>(() => {
    if (repos.length === 0) return [];
    const counts = new Map<string, number>();
    for (const repo of repos) {
      const lang = repo.language ?? 'Unspecified';
      counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([language, count]) => ({
        language,
        count,
        percent: Math.round((count / repos.length) * 100),
      }))
      .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language));
  }, [repos]);

  if (slices.length === 0) return null;

  return (
    <Card
      as="div"
      variant="outlined"
      padding="md"
      aria-label="Primary language distribution"
      className="flex flex-col gap-gutter-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
        <span className="font-label text-label-sm text-on-surface-container uppercase">
          PRIMARY LANGUAGE DISTRIBUTION
        </span>
        <span className="font-label text-label-sm text-secondary-text uppercase">
          BY REPOSITORY COUNT · NOT CODE BYTES
        </span>
      </div>

      {/* Segmented proportional bar */}
      <div
        className="w-full h-2.5 bg-background border border-outline-variant flex overflow-hidden"
        role="group"
        aria-label="Language distribution bar"
      >
        {slices.map((slice, idx) => {
          const isSelected = activeLanguage === slice.language;
          const isDimmed = activeLanguage !== 'all' && !isSelected;
          const tone = isSelected
            ? 'bg-acid-lime'
            : SEGMENT_TONES[idx % SEGMENT_TONES.length];

          return (
            <button
              key={slice.language}
              type="button"
              onClick={() =>
                onSelectLanguage(isSelected ? 'all' : slice.language)
              }
              title={`${slice.language}: ${slice.count} repos (${slice.percent}%)`}
              aria-label={`Filter by ${slice.language} (${slice.count} repositories)`}
              aria-pressed={isSelected}
              style={{ width: `${(slice.count / repos.length) * 100}%` }}
              className={`h-full transition-opacity duration-state-change border-r border-background last:border-r-0 ${tone} ${
                isDimmed ? 'opacity-30 hover:opacity-75' : 'opacity-100'
              }`}
            />
          );
        })}
      </div>

      {/* Interactive legend chips */}
      <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
        {slices.map((slice, idx) => {
          const isSelected = activeLanguage === slice.language;
          const tone = SEGMENT_TONES[idx % SEGMENT_TONES.length];

          return (
            <button
              key={slice.language}
              type="button"
              onClick={() =>
                onSelectLanguage(isSelected ? 'all' : slice.language)
              }
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border font-label text-label-sm uppercase transition-colors duration-state-change ${
                isSelected
                  ? 'bg-acid-lime text-on-acid-lime border-acid-lime'
                  : 'bg-background text-muted-text border-outline-variant hover:border-acid-lime hover:text-on-surface'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 inline-block ${
                  isSelected ? 'bg-on-acid-lime' : tone
                }`}
              />
              <span>{slice.language}</span>
              <span className="tabular-nums opacity-80">
                {slice.count} ({slice.percent}%)
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
