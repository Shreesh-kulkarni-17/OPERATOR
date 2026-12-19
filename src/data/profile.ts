import type { SectionId } from '@/types/navigation';

export type ArchitectureLens = 'ALL' | 'SYSTEMS' | 'SECURITY' | 'BUILD';

export const ARCHITECTURE_LENSES: readonly ArchitectureLens[] = [
  'ALL',
  'SYSTEMS',
  'SECURITY',
  'BUILD',
] as const;

export interface TopologyNode {
  id: string;
  code: string;
  label: string;
  domain: string;
  summary: string;
  tools: string;
  lenses: readonly Exclude<ArchitectureLens, 'ALL'>[];
  relatedRepo: string;
  workspaceSection: Extract<SectionId, 'projects' | 'arsenal' | 'activity'>;
  workspaceLabel: string;
  x: number;
  y: number;
  connections: readonly string[];
}

export const TOPOLOGY_NODES: readonly TopologyNode[] = [
  {
    id: 'sys',
    code: '01',
    label: 'LINUX',
    domain: 'System Environment',
    summary:
      'Fedora Linux daily workstation, SELinux-enforced workflows, and host-level inspection.',
    tools: 'Fedora Linux · Shell · Hyprland',
    lenses: ['SYSTEMS', 'SECURITY'],
    relatedRepo: 'rice-fedora-hyprland-dms',
    workspaceSection: 'arsenal',
    workspaceLabel: 'OPEN IN ARSENAL',
    x: 36,
    y: 72,
    connections: ['sec', 'dev'],
  },
  {
    id: 'sec',
    code: '02',
    label: 'SECURITY',
    domain: 'Cybersecurity & Auditing',
    summary:
      'Web application testing, HTTP traffic interception, and LLM security evaluation suites.',
    tools: 'Burp Suite · OWASP ZAP · Nmap',
    lenses: ['SECURITY'],
    relatedRepo: 'llm-owasp-eval-harness',
    workspaceSection: 'arsenal',
    workspaceLabel: 'OPEN IN ARSENAL',
    x: 112,
    y: 28,
    connections: ['sys', 'dev', 'net'],
  },
  {
    id: 'dev',
    code: '03',
    label: 'TOOLING',
    domain: 'Software Development',
    summary:
      'Building CLI utilities, host-blocking scripts, and structured software interfaces.',
    tools: 'Python · C · Kotlin · JavaScript',
    lenses: ['BUILD', 'SYSTEMS'],
    relatedRepo: 'Dynamic-Host-Blocking-System',
    workspaceSection: 'projects',
    workspaceLabel: 'OPEN IN REPOSITORY INDEX',
    x: 168,
    y: 82,
    connections: ['sys', 'sec', 'ops'],
  },
  {
    id: 'net',
    code: '04',
    label: 'NETWORK',
    domain: 'Protocols & Packets',
    summary:
      'Inspecting TCP/IP mechanics, DNS resolution, host filtering, and raw packet framing.',
    tools: 'Wireshark · POSIX Sockets · TCP/IP',
    lenses: ['SECURITY', 'SYSTEMS'],
    relatedRepo: 'Dynamic-Host-Blocking-System',
    workspaceSection: 'activity',
    workspaceLabel: 'OPEN IN ACTIVITY TRACE',
    x: 214,
    y: 24,
    connections: ['sec', 'ops'],
  },
  {
    id: 'ops',
    code: '05',
    label: 'LAB',
    domain: 'Isolated Experimentation',
    summary:
      'Containerized evaluation testbeds and local offline inference for repeatable research.',
    tools: 'Docker · Git · Ollama · Godot',
    lenses: ['BUILD', 'SECURITY'],
    relatedRepo: 'llm-owasp-eval-harness',
    workspaceSection: 'projects',
    workspaceLabel: 'OPEN IN REPOSITORY INDEX',
    x: 268,
    y: 56,
    connections: ['dev', 'net'],
  },
] as const;

export const PROFILE = {
  monogram: 'SK',
  brand: 'OPERATOR',
  name: 'SHREESH KULKARNI.',
  fullName: 'Shreesh Kulkarni',
  tagline: 'Exploring. Building. Securing.',
  bio: 'Cybersecurity enthusiast, developer and Linux explorer. Interested in understanding systems, building useful things and discovering how technology works beneath the surface.',
  focusBadge: 'FOCUS: SYSTEMS & SECURITY',
  identityBadge: 'ID // SEC-DEV · LINUX',
  email: 'shreeshkulkarni007@gmail.com',
  githubUsername: 'Shreesh-kulkarni-17',
  githubUrl: 'https://github.com/Shreesh-kulkarni-17',
  linkedinHandle: 'shreesh-kulkarni-519388323',
  linkedinUrl: 'https://www.linkedin.com/in/shreesh-kulkarni-519388323/',
  matrix: [
    { label: 'CURRENT FOCUS', value: 'Cybersecurity' },
    { label: 'ENVIRONMENT', value: 'Linux' },
    { label: 'INTERESTS', value: 'Security research / Development' },
  ],
  terminalRows: [
    { key: '> OPERATOR', value: 'Shreesh Kulkarni', accent: false },
    { key: '> FOCUS', value: 'Security / Systems / Dev', accent: false },
    { key: '> TOPICS', value: 'Research, Tooling, Collab', accent: false },
    { key: '> CHANNEL', value: 'Email · GitHub', accent: true },
  ],
} as const;
