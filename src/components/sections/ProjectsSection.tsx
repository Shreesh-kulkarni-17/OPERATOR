import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LanguageDistribution } from '@/components/projects/LanguageDistribution';
import { RepoDossier } from '@/components/projects/RepoDossier';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusDot } from '@/components/ui/StatusDot';
import { PROFILE } from '@/data/profile';
import { Flip, Reveal, usePrefersReducedMotion } from '@/motion';
import {
  GitHubApiError,
  fetchRepoReadmeRaw,
  fetchUserRepositories,
  formatRepoDate,
} from '@/services/github';
import type { GitHubRepo } from '@/types/portfolio';

type LoadStatus = 'loading' | 'loaded' | 'error';
type SortOption = 'updated' | 'stars' | 'name';

interface ProjectsSectionProps {
  onLayoutChange?: () => void;
}

/**
 * Section 02: GitHub Intelligence Workbench.
 * Full paginated public repository archive, interactive primary-language distribution,
 * GSAP Flip filter/sort transitions, desktop split-pane dossier, and mobile sheet.
 */
export function ProjectsSection({ onLayoutChange }: ProjectsSectionProps) {
  const reducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [status, setStatus] = useState<LoadStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>(
    'Unable to reach the GitHub API.',
  );
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('updated');

  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [readmeRaw, setReadmeRaw] = useState<string | null>(null);
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeError, setReadmeError] = useState<string | null>(null);

  const captureFlipState = useCallback(() => {
    if (reducedMotion || !listRef.current) return;
    const items = listRef.current.querySelectorAll('.repo-index-item');
    if (items.length > 0 && items.length <= 40) {
      flipStateRef.current = Flip.getState(items);
    }
  }, [reducedMotion]);

  const loadRepos = useCallback(async (signal?: AbortSignal) => {
    setStatus('loading');
    try {
      const data = await fetchUserRepositories(PROFILE.githubUsername, signal);
      setRepos(data);
      setSelectedRepoId((prev) => prev ?? data[0]?.id ?? null);
      setStatus('loaded');
      onLayoutChange?.();
    } catch (err) {
      if (signal?.aborted) return;
      if (err instanceof GitHubApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Network error while contacting GitHub API.');
      }
      setStatus('error');
      onLayoutChange?.();
    }
  }, [onLayoutChange]);

  useEffect(() => {
    const controller = new AbortController();
    void loadRepos(controller.signal);
    return () => controller.abort();
  }, [loadRepos]);

  // Close mobile dossier sheet on Escape
  useEffect(() => {
    if (!mobileSheetOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileSheetOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSheetOpen]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    for (const r of repos) {
      set.add(r.language ?? 'Unspecified');
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [repos]);

  const latestPushedRepo = useMemo(() => {
    if (repos.length === 0) return null;
    return [...repos].sort(
      (a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime(),
    )[0];
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = repos.filter((repo) => {
      const repoLang = repo.language ?? 'Unspecified';
      if (languageFilter !== 'all' && repoLang !== languageFilter) {
        return false;
      }
      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        (repo.description?.toLowerCase().includes(q) ?? false) ||
        repo.topics.some((t) => t.toLowerCase().includes(q))
      );
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'stars':
          return (
            b.stargazers_count - a.stargazers_count ||
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
          );
        case 'name':
          return a.name.localeCompare(b.name);
        case 'updated':
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });
  }, [repos, search, languageFilter, sortBy]);

  // Run GSAP Flip after filter/sort DOM updates
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || reducedMotion) {
      flipStateRef.current = null;
      return;
    }
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.3,
      ease: 'power2.out',
      stagger: 0.015,
      simple: true,
      prune: true,
    });
  }, [filteredRepos, reducedMotion]);

  const selectedRepo = useMemo(
    () =>
      filteredRepos.find((r) => r.id === selectedRepoId) ??
      repos.find((r) => r.id === selectedRepoId) ??
      filteredRepos[0] ??
      null,
    [filteredRepos, repos, selectedRepoId],
  );

  // Lazy-fetch README when selected repository changes
  useEffect(() => {
    if (!selectedRepo) {
      setReadmeRaw(null);
      setReadmeError(null);
      return;
    }

    const controller = new AbortController();
    setReadmeLoading(true);
    setReadmeError(null);

    fetchRepoReadmeRaw(PROFILE.githubUsername, selectedRepo.name, controller.signal)
      .then((raw) => {
        if (!controller.signal.aborted) setReadmeRaw(raw);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setReadmeRaw(null);
        setReadmeError(
          err instanceof GitHubApiError
            ? err.message
            : 'Unable to load README.md preview.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setReadmeLoading(false);
      });

    return () => controller.abort();
  }, [selectedRepo]);

  // Close mobile sheet on Escape
  useEffect(() => {
    if (!mobileSheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileSheetOpen]);

  function handleSearchChange(value: string) {
    captureFlipState();
    setSearch(value);
  }

  function handleLanguageChange(lang: string) {
    captureFlipState();
    setLanguageFilter(lang);
  }

  function handleSortChange(sort: SortOption) {
    captureFlipState();
    setSortBy(sort);
  }

  function handleSelectRepo(repo: GitHubRepo) {
    setSelectedRepoId(repo.id);
    if (window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  }

  const hasFiltersActive = search.trim().length > 0 || languageFilter !== 'all';

  return (
    <section
      id="projects"
      aria-labelledby="repo-heading"
      className="flex flex-col gap-gutter-lg py-gutter-2xl md:py-section border-t border-outline-variant scroll-mt-24"
    >
      <SectionHeader
        sectionCode="02 // REPOSITORY INDEX"
        title="The things I've built."
        subtitle="Live public repository archive retrieved from GitHub with split-pane inspection."
        headingId="repo-heading"
        rightSlot={
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-acid-lime-muted border border-outline rounded-xs font-label text-label-sm text-on-acid-lime-muted uppercase hover:border-acid-lime transition-colors duration-state-change ease-state-change"
          >
            <span>GITHUB // {PROFILE.githubUsername.toUpperCase()}</span>
            <Icon name="north_east" size={14} />
          </a>
        }
      />

      {/* Overview Telemetry Strip */}
      <Reveal direction="up" delay={40}>
        <Card as="div" variant="outlined" padding="md" aria-label="Repository overview">
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md">
              <dt className="font-label text-label-sm text-secondary-text uppercase">
                PUBLIC REPOSITORIES
              </dt>
              <dd className="font-headline text-headline-md text-on-surface-container tabular-nums">
                {status === 'loaded' ? repos.length : '—'}
              </dd>
            </div>

            <div className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md">
              <dt className="font-label text-label-sm text-secondary-text uppercase">
                PRIMARY LANGUAGES
              </dt>
              <dd className="font-headline text-headline-md text-on-surface-container tabular-nums">
                {status === 'loaded'
                  ? languages.filter((l) => l !== 'Unspecified').length
                  : '—'}
              </dd>
            </div>

            <div className="flex flex-col gap-gutter-xs border-l border-outline-variant pl-gutter-md">
              <dt className="font-label text-label-sm text-secondary-text uppercase">
                MOST RECENTLY PUSHED
              </dt>
              <dd className="font-headline text-headline-md text-acid-lime truncate">
                {status === 'loaded' && latestPushedRepo ? latestPushedRepo.name : '—'}
              </dd>
            </div>
          </dl>
        </Card>
      </Reveal>

      {/* Interactive Primary-Language Distribution */}
      {status === 'loaded' && repos.length > 0 && (
        <LanguageDistribution
          repos={repos}
          activeLanguage={languageFilter}
          onSelectLanguage={handleLanguageChange}
        />
      )}

      {/* Search, Language Filter & Sort Controls */}
      <Card as="div" variant="outlined" padding="md" aria-label="Search and filter repositories">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
          <div className="md:col-span-6 relative">
            <label htmlFor="repo-search" className="sr-only">
              Search repositories
            </label>
            <Icon
              name="search"
              size={18}
              className="text-secondary-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="repo-search"
              type="search"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={`Search ${PROFILE.githubUsername} repositories or descriptions...`}
              className="w-full bg-background border border-outline-variant rounded-none pl-10 pr-gutter-md py-gutter-sm font-label text-label-md text-on-surface placeholder:text-secondary-text focus:border-acid-lime focus:ring-0"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="lang-filter" className="sr-only">
              Filter by programming language
            </label>
            <select
              id="lang-filter"
              value={languageFilter}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-full bg-background border border-outline-variant rounded-none px-gutter-md py-gutter-sm font-label text-label-md text-on-surface uppercase focus:border-acid-lime focus:ring-0"
            >
              <option value="all">LANGUAGE: ALL</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  LANG: {lang.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="repo-sort" className="sr-only">
              Sort repositories
            </label>
            <select
              id="repo-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="w-full bg-background border border-outline-variant rounded-none px-gutter-md py-gutter-sm font-label text-label-md text-on-surface uppercase focus:border-acid-lime focus:ring-0"
            >
              <option value="updated">SORT: RECENTLY UPDATED</option>
              <option value="stars">SORT: STARS</option>
              <option value="name">SORT: NAME (A-Z)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* State 1: Loading */}
      {status === 'loading' && (
        <div
          aria-label="Loading repositories"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
        >
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm animate-skeleton"
              >
                <div className="h-5 w-40 bg-surface-container-high" />
                <div className="h-4 w-full bg-surface-container-high" />
              </div>
            ))}
          </div>
          <div className="hidden lg:block lg:col-span-7 bg-surface-container border border-outline-variant p-gutter-lg animate-skeleton h-80" />
        </div>
      )}

      {/* State 2: Error */}
      {status === 'error' && (
        <Card
          as="div"
          variant="outlined"
          padding="lg"
          className="border-error p-gutter-2xl flex flex-col items-center text-center gap-gutter-md"
        >
          <span className="font-label text-label-md text-error uppercase">
            SYNC UNAVAILABLE
          </span>
          <h2 className="font-headline text-headline-md text-on-surface-container">
            Repository sync interrupted
          </h2>
          <p className="font-body text-body-md text-muted-text max-w-prose">
            {errorMessage}
          </p>
          <Button variant="outline" size="sm" onClick={() => void loadRepos()}>
            Retry discovery
          </Button>
        </Card>
      )}

      {/* State 3: Empty */}
      {status === 'loaded' && repos.length === 0 && (
        <Card
          as="div"
          variant="outlined"
          padding="lg"
          className="p-gutter-2xl flex flex-col items-center text-center gap-gutter-md"
        >
          <h2 className="font-headline text-headline-md text-on-surface-container">
            No public repositories discovered
          </h2>
          <p className="font-body text-body-md text-muted-text max-w-prose">
            No public repositories were returned for {PROFILE.githubUsername}.
          </p>
        </Card>
      )}

      {/* State 4: No Search Results */}
      {status === 'loaded' && repos.length > 0 && filteredRepos.length === 0 && (
        <Card
          as="div"
          variant="outlined"
          padding="lg"
          className="p-gutter-2xl flex flex-col items-center text-center gap-gutter-md"
        >
          <h2 className="font-headline text-headline-md text-on-surface-container">
            No matching repositories
          </h2>
          <p className="font-body text-body-md text-muted-text max-w-prose">
            No repositories matched the active search query or language filter.
          </p>
          {hasFiltersActive && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                captureFlipState();
                setSearch('');
                setLanguageFilter('all');
              }}
            >
              Reset filters
            </Button>
          )}
        </Card>
      )}

      {/* State 5: Split-Pane Workbench */}
      {status === 'loaded' && filteredRepos.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left 5 cols: Preserved-Scroll Repository Index */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between px-gutter-xs font-label text-label-sm text-secondary-text uppercase tabular-nums">
              <span>INDEX // {filteredRepos.length} OF {repos.length} REPOS</span>
              <span className="lg:hidden text-acid-lime">TAP TO INSPECT</span>
            </div>

            <div
              ref={listRef}
              role="group"
              aria-label="Repositories"
              className="flex flex-col gap-gutter-sm lg:max-h-[720px] lg:overflow-y-auto lg:pr-gutter-xs"
            >
              {filteredRepos.map((repo) => {
                const isSelected = selectedRepo?.id === repo.id;
                return (
                  <button
                    key={repo.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-flip-id={`repo-${repo.id}`}
                    onClick={() => handleSelectRepo(repo)}
                    className={`repo-index-item w-full text-left bg-surface-container border rounded-none p-gutter-md flex flex-col gap-gutter-sm transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'border-acid-lime bg-surface-container'
                        : 'border-outline-variant hover:border-acid-lime'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          <span
                            className={`font-headline text-headline-md break-all ${
                              isSelected
                                ? 'text-acid-lime'
                                : repo.archived
                                  ? 'text-muted-text'
                                  : 'text-on-surface-container'
                            }`}
                          >
                            {repo.name}
                          </span>
                          {repo.archived && (
                            <Badge variant="high" chamfered>
                              ARCHIVED
                            </Badge>
                          )}
                          {repo.fork && (
                            <Badge variant="outline" chamfered>
                              FORK
                            </Badge>
                          )}
                        </div>
                      </div>

                      {repo.language && (
                        <span className="inline-flex items-center gap-gutter-xs px-gutter-xs py-gutter-xs bg-background border border-outline-variant shrink-0">
                          <StatusDot
                            size="sm"
                            pulse={false}
                            tone={isSelected || !repo.archived ? 'accent' : 'muted'}
                          />
                          <span className="font-label text-label-sm text-on-surface-container uppercase">
                            {repo.language}
                          </span>
                        </span>
                      )}
                    </div>

                    <p className="font-body text-body-md text-muted-text line-clamp-2 text-pretty">
                      {repo.description || 'No description provided.'}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant font-label text-label-sm text-secondary-text uppercase tabular-nums">
                      <span>★ {repo.stargazers_count} · ⑂ {repo.forks_count}</span>
                      <span>UPD {formatRepoDate(repo.updated_at)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 cols (Desktop): Sticky Split-Pane Dossier */}
          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24">
            {selectedRepo && (
              <RepoDossier
                repo={selectedRepo}
                readmeRaw={readmeRaw}
                readmeLoading={readmeLoading}
                readmeError={readmeError}
              />
            )}
          </div>
        </div>
      )}

      {/* Mobile Full-Screen Dossier Sheet */}
      {mobileSheetOpen && selectedRepo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-repo-title"
          className="lg:hidden fixed inset-0 z-40 bg-background overflow-y-auto p-page-margin-mobile pt-gutter-lg pb-gutter-2xl"
        >
          <div className="max-w-2xl mx-auto">
            <RepoDossier
              repo={selectedRepo}
              readmeRaw={readmeRaw}
              readmeLoading={readmeLoading}
              readmeError={readmeError}
              onBack={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
