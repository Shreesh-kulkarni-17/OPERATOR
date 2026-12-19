export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  fork: boolean;
  archived: boolean;
  visibility?: string;
  license?: {
    spdx_id: string | null;
    name: string;
  } | null;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
}

export type ArsenalGroupId = 'languages' | 'security' | 'environment' | 'technologies';

export interface ArsenalTool {
  id: string;
  name: string;
  group: string;
  groupId: ArsenalGroupId;
  note: string;
  relatedIds: readonly string[];
  wide?: boolean;
}

export interface ArsenalModule {
  id: ArsenalGroupId;
  code: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  summary: string;
  tools: ArsenalTool[];
}

export type ActivityCategory = 'PROJECT' | 'EXPERIMENT' | 'LEARNING' | 'SYSTEM';

export interface ActivityEntry {
  id: string;
  code: string;
  dateLabel: string;
  datePrecision: 'EXACT' | 'YEAR' | 'ONGOING';
  category: ActivityCategory;
  title: string;
  summary: string;
  technicalContext: string;
  tools: readonly string[];
  repoName?: string;
  repoUrl?: string;
  hasArsenalLink?: boolean;
}
