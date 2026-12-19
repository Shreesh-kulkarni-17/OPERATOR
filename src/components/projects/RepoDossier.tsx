import { Badge } from '@/components/ui/Badge';
import { Button, ExternalButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { SafeMarkdown } from '@/components/ui/SafeMarkdown';
import { StatusDot } from '@/components/ui/StatusDot';
import { PROFILE } from '@/data/profile';
import { formatRepoDate } from '@/services/github';
import type { GitHubRepo } from '@/types/portfolio';

interface RepoDossierProps {
  repo: GitHubRepo;
  readmeRaw: string | null;
  readmeLoading: boolean;
  readmeError: string | null;
  onBack?: () => void;
}

/**
 * Detailed repository dossier displaying real GitHub metadata,
 * dates, topics, statistics, and sanitized README preview.
 */
export function RepoDossier({
  repo,
  readmeRaw,
  readmeLoading,
  readmeError,
  onBack,
}: RepoDossierProps) {
  const visibilityLabel = (repo.visibility ?? 'public').toUpperCase();

  return (
    <Card
      as="article"
      variant="accent"
      padding="lg"
      aria-labelledby="dossier-repo-title"
      className="flex flex-col gap-gutter-lg"
    >
      {onBack && (
        <div className="pb-gutter-sm border-b border-outline-variant">
          <Button variant="outline" size="sm" onClick={onBack}>
            <Icon name="arrow_back" size={16} />
            <span>Back to index</span>
          </Button>
        </div>
      )}

      {/* Dossier Header */}
      <header className="flex flex-wrap items-start justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="font-label text-label-sm text-acid-lime uppercase">
              DOSSIER // {repo.full_name.toUpperCase()}
            </span>
            <Badge variant="muted" chamfered>
              {visibilityLabel}
            </Badge>
            {repo.fork && (
              <Badge variant="outline" chamfered>
                FORK
              </Badge>
            )}
            {repo.archived && (
              <Badge variant="high" chamfered>
                ARCHIVED
              </Badge>
            )}
          </div>

          <h2
            id="dossier-repo-title"
            className="font-headline text-display-md-mobile md:text-display-md text-on-surface-container break-words"
          >
            {repo.name}
          </h2>

          <div className="flex flex-wrap gap-x-gutter-md gap-y-gutter-xs font-label text-label-sm text-secondary-text uppercase tabular-nums">
            <span>CREATED {formatRepoDate(repo.created_at)}</span>
            <span>UPDATED {formatRepoDate(repo.updated_at)}</span>
            <span>PUSHED {formatRepoDate(repo.pushed_at)}</span>
          </div>
        </div>

        {repo.language && (
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-background border border-outline-variant">
            <StatusDot
              size="sm"
              pulse={false}
              tone={repo.archived ? 'muted' : 'accent'}
            />
            <span className="font-label text-label-sm text-on-surface-container uppercase">
              {repo.language}
            </span>
          </span>
        )}
      </header>

      {/* Description */}
      <div className="flex flex-col gap-gutter-xs border-l-2 border-acid-lime pl-gutter-md">
        <span className="font-label text-label-sm text-acid-lime uppercase">
          DESCRIPTION
        </span>
        <p className="font-body text-body-md text-on-surface-container text-pretty">
          {repo.description || 'No repository description provided on GitHub.'}
        </p>
      </div>

      {/* Topics */}
      {repo.topics.length > 0 && (
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-secondary-text uppercase">
            TOPICS
          </span>
          <div className="flex flex-wrap gap-gutter-xs">
            {repo.topics.map((topic) => (
              <span
                key={topic}
                className="font-label text-label-sm text-on-surface-container bg-background border border-outline-variant px-gutter-sm py-gutter-xs uppercase"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="bg-background border border-outline-variant p-gutter-md">
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md tabular-nums">
          <div>
            <dt className="font-label text-label-sm text-secondary-text uppercase">
              STARS
            </dt>
            <dd className="font-headline text-headline-md text-on-surface">
              {repo.stargazers_count}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-secondary-text uppercase">
              FORKS
            </dt>
            <dd className="font-headline text-headline-md text-on-surface">
              {repo.forks_count}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-secondary-text uppercase">
              WATCHERS
            </dt>
            <dd className="font-headline text-headline-md text-on-surface">
              {repo.watchers_count}
            </dd>
          </div>
          <div>
            <dt className="font-label text-label-sm text-secondary-text uppercase">
              OPEN ISSUES
            </dt>
            <dd className="font-headline text-headline-md text-on-surface">
              {repo.open_issues_count}
            </dd>
          </div>
        </dl>
      </div>

      {/* Sanitized README Preview */}
      <div className="bg-background border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between pb-gutter-xs border-b border-outline-variant">
          <div className="flex items-center gap-gutter-xs">
            <Icon name="description" size={16} className="text-acid-lime" />
            <span className="font-label text-label-sm text-on-surface-container uppercase">
              README.MD PREVIEW
            </span>
          </div>
          <span className="font-label text-label-sm text-secondary-text uppercase">
            BRANCH: {repo.default_branch}
          </span>
        </div>

        <div className="max-h-72 overflow-y-auto pr-gutter-xs">
          {readmeLoading ? (
            <div className="flex flex-col gap-gutter-xs animate-skeleton py-gutter-sm">
              <div className="h-4 w-1/2 bg-surface-container-high" />
              <div className="h-4 w-full bg-surface-container-high" />
              <div className="h-4 w-5/6 bg-surface-container-high" />
            </div>
          ) : readmeError ? (
            <p className="font-label text-label-sm text-error uppercase">
              {readmeError}
            </p>
          ) : readmeRaw ? (
            <SafeMarkdown markdown={readmeRaw} />
          ) : (
            <p className="font-body text-body-md text-secondary-text">
              No README.md available on the default branch.
            </p>
          )}
        </div>
      </div>

      {/* External Links */}
      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
        <ExternalButtonLink href={repo.html_url} variant="primary" size="sm">
          <span>Open repository</span>
          <Icon name="north_east" size={16} />
        </ExternalButtonLink>

        <div className="flex items-center gap-gutter-md">
          {repo.license?.spdx_id && (
            <span className="font-label text-label-sm text-secondary-text uppercase">
              LICENSE: {repo.license.spdx_id}
            </span>
          )}
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase text-secondary-text hover:text-acid-lime transition-colors duration-state-change"
          >
            <span>GitHub Profile</span>
            <Icon name="north_east" size={14} />
          </a>
        </div>
      </footer>
    </Card>
  );
}
