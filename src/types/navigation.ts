export type SectionId = 'about' | 'projects' | 'arsenal' | 'activity' | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  to: string;
  sectionCode: string;
  sectionLabel: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'about',
    label: 'About',
    to: '/#about',
    sectionCode: '01 // ABOUT',
    sectionLabel: 'SECTION // ABOUT',
  },
  {
    id: 'projects',
    label: 'Projects',
    to: '/#projects',
    sectionCode: '02 // REPOSITORY INDEX',
    sectionLabel: 'SECTION // REPOSITORY INDEX',
  },
  {
    id: 'arsenal',
    label: 'Arsenal',
    to: '/#arsenal',
    sectionCode: '03 // ARSENAL',
    sectionLabel: 'SECTION // ARSENAL',
  },
  {
    id: 'activity',
    label: 'Activity',
    to: '/#activity',
    sectionCode: '04 // ACTIVITY LOG',
    sectionLabel: 'SECTION // ACTIVITY LOG',
  },
  {
    id: 'contact',
    label: 'Contact',
    to: '/#contact',
    sectionCode: '05 // CONTACT',
    sectionLabel: 'SECTION // CONTACT',
  },
] as const;

export const SECTION_IDS: readonly SectionId[] = NAV_ITEMS.map((item) => item.id);

export function resolveNavMetaById(id: string | null): NavItem {
  const found = NAV_ITEMS.find((item) => item.id === id);
  return found ?? NAV_ITEMS[0];
}
