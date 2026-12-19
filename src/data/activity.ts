import type { ActivityEntry } from '@/types/portfolio';

/**
 * Grounded operational milestones derived strictly from confirmed repositories,
 * workstation environment, and documented technical focus areas.
 */
export const ACTIVITY_ENTRIES: readonly ActivityEntry[] = [
  {
    id: 'evt-llm-owasp-eval-harness',
    code: 'EVT // 01',
    dateLabel: '2026',
    datePrecision: 'YEAR',
    category: 'PROJECT',
    title: 'llm-owasp-eval-harness — OWASP LLM Top 10 Evaluation Harness',
    summary:
      'Built an evaluation harness in Python targeting OWASP LLM Top 10 security test suites and structured reporting.',
    technicalContext:
      'Modular engine with adapters, evaluators, YAML test suites, Docker packaging, and automated pytest coverage.',
    tools: ['Python', 'Docker', 'AI/LLMs'],
    repoName: 'llm-owasp-eval-harness',
    repoUrl: 'https://github.com/Shreesh-kulkarni-17/llm-owasp-eval-harness',
    hasArsenalLink: true,
  },
  {
    id: 'evt-dhbs',
    code: 'EVT // 02',
    dateLabel: '2026',
    datePrecision: 'YEAR',
    category: 'PROJECT',
    title: 'Dynamic-Host-Blocking-System — Host Filtering & Network Control',
    summary:
      'Developed a Python-based Dynamic Host Blocking System (DHBS) for host-level blocking workflows.',
    technicalContext:
      'Explores host-level network filtering, rule management, and Linux networking integration.',
    tools: ['Python', 'Networking', 'Linux security tools'],
    repoName: 'Dynamic-Host-Blocking-System',
    repoUrl: 'https://github.com/Shreesh-kulkarni-17/Dynamic-Host-Blocking-System',
    hasArsenalLink: true,
  },
  {
    id: 'evt-fedora-hyprland-rice',
    code: 'EVT // 03',
    dateLabel: '2026',
    datePrecision: 'YEAR',
    category: 'SYSTEM',
    title: 'rice-fedora-hyprland-dms — Fedora Workstation & Wayland Environment',
    summary:
      'Configured and versioned a Fedora Linux + Hyprland + DMS + Kitty + Matugen desktop environment.',
    technicalContext:
      'Reproducible workstation setup combining QML configuration, terminal tooling, and daily Linux operations.',
    tools: ['Fedora Linux', 'Git', 'GitHub'],
    repoName: 'rice-fedora-hyprland-dms',
    repoUrl: 'https://github.com/Shreesh-kulkarni-17/rice-fedora-hyprland-dms',
    hasArsenalLink: true,
  },
  {
    id: 'evt-shop-app',
    code: 'EVT // 04',
    dateLabel: '2026-07-10',
    datePrecision: 'EXACT',
    category: 'PROJECT',
    title: 'shop-app — Structured Application Development in Kotlin',
    summary:
      'Created a Kotlin application repository exploring structured application architecture and mobile workflows.',
    technicalContext:
      'Repository initialized on GitHub with Kotlin codebase and version-controlled iteration.',
    tools: ['Kotlin', 'Git', 'GitHub'],
    repoName: 'shop-app',
    repoUrl: 'https://github.com/Shreesh-kulkarni-17/shop-app',
    hasArsenalLink: true,
  },
  {
    id: 'evt-security-analysis',
    code: 'EVT // 05',
    dateLabel: 'ONGOING',
    datePrecision: 'ONGOING',
    category: 'LEARNING',
    title: 'Web Security Testing & Packet-Level Network Diagnostics',
    summary:
      'Hands-on study of HTTP traffic interception, vulnerability inspection, port enumeration, and TCP/IP packet analysis.',
    technicalContext:
      'Combining proxy-based web testing with network discovery and socket-level protocol diagnostics on Linux.',
    tools: ['Burp Suite', 'OWASP ZAP', 'Wireshark', 'Nmap', 'C'],
    hasArsenalLink: true,
  },
  {
    id: 'evt-local-ai-simulation',
    code: 'EVT // 06',
    dateLabel: 'ONGOING',
    datePrecision: 'ONGOING',
    category: 'EXPERIMENT',
    title: 'Local LLM Workflows & Real-Time Engine Exploration',
    summary:
      'Experimenting with offline model inference via Ollama and real-time 2D/3D simulation loops in Godot.',
    technicalContext:
      'Exploring private, containerized local inference alongside interactive scene architecture.',
    tools: ['Ollama', 'AI/LLMs', 'Docker', 'Godot'],
    hasArsenalLink: true,
  },
] as const;
