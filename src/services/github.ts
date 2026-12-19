import type { GitHubRepo } from '@/types/portfolio';

const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_TTL_MS = 15 * 60 * 1000;
const PER_PAGE = 100;
const MAX_PAGES = 10;

interface CacheEntry<T> {
  timestamp: number;
  data: T;
}

export class GitHubApiError extends Error {
  status: number;
  rateLimited: boolean;
  resetAt: string | null;

  constructor(
    message: string,
    status: number,
    rateLimited = false,
    resetAt: string | null = null,
  ) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.rateLimited = rateLimited;
    this.resetAt = resetAt;
  }
}

function readCache<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): void {
  try {
    const payload: CacheEntry<T> = { timestamp: Date.now(), data };
    window.sessionStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or restricted mode errors
  }
}

function buildApiError(response: Response, context: string): GitHubApiError {
  const remaining = response.headers.get('X-RateLimit-Remaining');
  const resetEpoch = response.headers.get('X-RateLimit-Reset');
  const rateLimited =
    response.status === 429 ||
    (response.status === 403 && remaining === '0');

  let resetAt: string | null = null;
  if (resetEpoch) {
    const ms = Number(resetEpoch) * 1000;
    if (!Number.isNaN(ms)) {
      resetAt = new Date(ms).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }

  return new GitHubApiError(
    rateLimited
      ? `GitHub API rate limit exceeded${resetAt ? ` (resets at ${resetAt})` : ''}`
      : `${context} returned HTTP ${response.status}`,
    response.status,
    rateLimited,
    resetAt,
  );
}

/**
 * Fetches all public repositories for a GitHub user across all pages,
 * with sessionStorage caching and rate-limit error reporting.
 */
export async function fetchUserRepositories(
  username: string,
  signal?: AbortSignal,
): Promise<GitHubRepo[]> {
  const cacheKey = `op_gh_repos_all_${username}`;
  const cached = readCache<GitHubRepo[]>(cacheKey);
  if (cached) return cached;

  const allRepos: GitHubRepo[] = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?type=public&sort=updated&per_page=${PER_PAGE}&page=${page}`;
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal,
    });

    if (!response.ok) {
      throw buildApiError(response, 'GitHub repositories fetch');
    }

    const batch = (await response.json()) as GitHubRepo[];
    allRepos.push(...batch);

    const linkHeader = response.headers.get('Link') ?? '';
    const hasNext = linkHeader.includes('rel="next"');
    if (batch.length < PER_PAGE && !hasNext) {
      break;
    }
  }

  writeCache(cacheKey, allRepos);
  return allRepos;
}

/**
 * Lazy-fetches raw README markdown for a repository with sessionStorage caching.
 * Returns null cleanly if no README exists (HTTP 404).
 */
export async function fetchRepoReadmeRaw(
  username: string,
  repoName: string,
  signal?: AbortSignal,
): Promise<string | null> {
  const cacheKey = `op_gh_readme_raw_${username}_${repoName}`;
  const cached = readCache<string | null>(cacheKey);
  if (cached !== null) return cached;

  const response = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/readme`,
    {
      headers: { Accept: 'application/vnd.github.raw+json' },
      signal,
    },
  );

  if (response.status === 404) {
    writeCache(cacheKey, null);
    return null;
  }

  if (!response.ok) {
    throw buildApiError(response, 'GitHub README fetch');
  }

  const rawText = (await response.text()).slice(0, 8000);
  writeCache(cacheKey, rawText);
  return rawText || null;
}

export function formatRepoDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toISOString().slice(0, 10);
}
